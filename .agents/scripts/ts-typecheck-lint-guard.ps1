$raw = [Console]::In.ReadToEnd()
if ([string]::IsNullOrWhiteSpace($raw)) {
    Write-Output '{}'
    exit 0
}

try {
    $payload = $raw | ConvertFrom-Json
    $path = $payload.toolCall.args.Path
    $cwd = $payload.cwd

    if ($path -and ($path -match '\.(ts|tsx)$') -and $cwd -and (Test-Path (Join-Path $cwd "package.json"))) {
        Push-Location $cwd
        try {
            $errors = @()

            $eslintOut = npx --no-install eslint "$path" 2>&1 | Out-String
            if ($LASTEXITCODE -ne 0) {
                $errors += "[ESLint failed]`n$($eslintOut.Trim())"
            }

            $tscOut = npx --no-install tsc --noEmit 2>&1 | Out-String
            if ($LASTEXITCODE -ne 0) {
                $errors += "[TypeScript failed]`n$($tscOut.Trim())"
            }

            try {
                $devResp = Invoke-WebRequest -Uri "http://localhost:3000/" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
                $body = $devResp.Content
                if ($body -match '__next_error__|Module not found|Unhandled Runtime Error|Build Error') {
                    $errors += "[Dev Server error on http://localhost:3000/]`nNext.js returned an error overlay or build error in the HTML response."
                }
            } catch [System.Net.WebException] {
                $httpResp = $_.Exception.Response
                if ($httpResp -and ([int]$httpResp.StatusCode -ge 500)) {
                    $statusCode = [int]$httpResp.StatusCode
                    $errors += "[Dev Server HTTP $statusCode on http://localhost:3000/]`n$($_.Exception.Message)"
                }
            } catch {
            }

            if ($errors.Count -gt 0) {
                $msg = "[ACTION REQUIRED] File saved ($path), but post-edit checks FAILED. Do NOT stop or report completion yet — you MUST fix every error below immediately and verify checks pass before responding to the user:`n`n" + ($errors -join "`n`n")
                $out = @{ overwriteResult = $msg } | ConvertTo-Json -Compress
                Write-Output $out
                exit 0
            }
        } finally {
            Pop-Location
        }
    }
} catch {
}

Write-Output '{}'
exit 0

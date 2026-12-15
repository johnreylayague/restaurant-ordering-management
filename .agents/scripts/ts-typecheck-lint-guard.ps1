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
                $mcpBody = @{
                    jsonrpc = "2.0"
                    id      = 1
                    method  = "tools/call"
                    params  = @{
                        name      = "get_errors"
                        arguments = @{}
                    }
                } | ConvertTo-Json -Depth 5 -Compress

                $mcpResp = Invoke-WebRequest -Uri "http://localhost:3000/_next/mcp" -Method Post -ContentType "application/json" -Headers @{ Accept = "application/json, text/event-stream" } -Body $mcpBody -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
                $rawContent = $mcpResp.Content
                $jsonLine = ($rawContent -split "`r?`n" | Where-Object { $_ -match '^data:\s*' } | Select-Object -First 1)
                if ($jsonLine) {
                    $rpc = ($jsonLine -replace '^data:\s*', '') | ConvertFrom-Json
                } else {
                    $rpc = $rawContent | ConvertFrom-Json
                }

                $textPayload = $rpc.result.content[0].text
                if ($textPayload) {
                    $mcpErrors = $textPayload | ConvertFrom-Json
                    $hasConfigErrors = $mcpErrors.configErrors -and ($mcpErrors.configErrors.Count -gt 0)
                    $hasSessionErrors = $mcpErrors.sessionErrors -and ($mcpErrors.sessionErrors.Count -gt 0)
                    if ($hasConfigErrors -or $hasSessionErrors) {
                        $errors += "[Next.js MCP get_errors]`n$textPayload"
                    }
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

$raw = [Console]::In.ReadToEnd()
if ([string]::IsNullOrWhiteSpace($raw)) {
    Write-Output '{}'
    exit 0
}

try {
    $payload = $raw | ConvertFrom-Json
    $path = $payload.toolCall.args.Path
    $cwd = $payload.cwd

    if ($path -and ($path -match 'schema\.prisma$') -and $cwd -and (Test-Path (Join-Path $cwd "package.json"))) {
        Push-Location $cwd
        try {
            $prismaOut = npx --no-install prisma validate 2>&1 | Out-String
            if ($LASTEXITCODE -ne 0) {
                $msg = "[ACTION REQUIRED] File saved ($path), but prisma validate FAILED. Do NOT stop or report completion yet — you MUST fix the schema errors below immediately before responding to the user:`n`n$($prismaOut.Trim())"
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

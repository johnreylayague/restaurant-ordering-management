# PostToolUse lint guard for edited .ts/.tsx files
# Clean no-op during prep before package.json exists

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
            $null = npx --no-install eslint "$path" 2>&1
        } finally {
            Pop-Location
        }
    }
} catch {
    # Fail open on hook errors
}

Write-Output '{}'
exit 0

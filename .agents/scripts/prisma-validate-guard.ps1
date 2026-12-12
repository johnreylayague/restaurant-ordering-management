# PostToolUse Prisma schema validation guard
# Runs `npx prisma validate` whenever prisma/schema.prisma is modified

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
            $null = npx --no-install prisma validate 2>&1
        } finally {
            Pop-Location
        }
    }
} catch {
    # Fail open on hook errors
}

Write-Output '{}'
exit 0

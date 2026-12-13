# PreToolUse safety guard for Antigravity CLI (agy)
# - Allows full read/write access to local dev .env files
# - Blocks destructive DB/Git/OS commands and force-adding .env to Git

$raw = [Console]::In.ReadToEnd()
if ([string]::IsNullOrWhiteSpace($raw)) {
    Write-Output '{"decision":"allow"}'
    exit 0
}

try {
    $payload = $raw | ConvertFrom-Json
} catch {
    Write-Output '{"decision":"allow"}'
    exit 0
}

$toolName = $payload.toolCall.name
$argsObj = $payload.toolCall.args

if ($toolName -eq "run_command" -and $null -ne $argsObj.CommandLine) {
    $cmd = [string]$argsObj.CommandLine

    $blockedPatterns = @(
        @{ Pattern = '(?i)git\s+add\s+.*(-f|--force).*\.env'; Reason = "Blocked: Do not force-add .env files to Git." },
       # @{ Pattern = '(?i)prisma\s+migrate\s+reset\s+.*--force'; Reason = "Blocked: Destructive Prisma reset requires explicit user approval." },
        @{ Pattern = '(?i)\bDROP\s+(DATABASE|SCHEMA|TABLE)\b'; Reason = "Blocked: Destructive SQL DROP statement requires explicit user approval." },
        @{ Pattern = '(?i)git\s+push\s+.*(-f|--force)\b'; Reason = "Blocked: Force pushing requires explicit user approval." },
        @{ Pattern = '(?i)(rm\s+-rf\s+/|Remove-Item\s+.*-Recurse.*-Force\s+[A-Za-z]:\\$)'; Reason = "Blocked: Destructive root-level deletion is prohibited." }
    )

    foreach ($rule in $blockedPatterns) {
        if ($cmd -match $rule.Pattern) {
            $out = @{
                decision = "deny"
                reason   = $rule.Reason
            } | ConvertTo-Json -Compress
            Write-Output $out
            exit 0
        }
    }
}

Write-Output '{"decision":"allow"}'
exit 0

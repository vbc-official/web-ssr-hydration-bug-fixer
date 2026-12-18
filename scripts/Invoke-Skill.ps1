<#
.SYNOPSIS
PowerShell runner for standalone skill repository web-ssr-hydration-bug-fixer.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/web-ssr-hydration-bug-fixer'
)

$ErrorActionPreference = 'Stop'
$SkillId = '018'
$SkillSlug = 'web-ssr-hydration-bug-fixer'
$RepoUrl = 'https://github.com/vbc-official/web-ssr-hydration-bug-fixer.git'

$RequiredInputs = @(
    @{ Field = 'Error Message & Component Trace'; Detail = 'Browser console hydration diff, React error code, or SSR framework stack trace.' },
    @{ Field = 'Affected Route / Component'; Detail = 'Files rendering the mismatched subtree and any shared layouts or providers.' },
    @{ Field = 'SSR Framework'; Detail = 'Next.js (App/Pages Router), Remix, Astro, or Nuxt version.' },
    @{ Field = 'Dynamic Data Sources'; Detail = 'Timestamps, currency/locale formatting, feature flags, or persisted client storage read during render.' }
)
$Checklist = @(
    'Root-cause identification of the exact server/client DOM divergence.',
    'Fixed HTML nesting, deterministic props/IDs, or `useSyncExternalStore` client snapshot hook.',
    'Verified zero hydration warnings in both dev and production SSR builds.',
    'Regression test covering SSR HTML output vs. client hydration.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Diagnosing and Fixing SSR Hydration Mismatches'
            Category = 'Frontend & Web Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}

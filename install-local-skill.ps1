param(
    [string]$EnginePath = (Join-Path $PSScriptRoot 'engine'),
    [string[]]$Targets = @((Join-Path $env:USERPROFILE '.codex\skills\amirho3einai-clips'), (Join-Path $env:USERPROFILE '.claude\skills\amirho3einai-clips'))
)
$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$skillSource = Join-Path $projectRoot 'skills\amirho3einai-clips'
# Running the installer authorizes its dependency setup as one operation.
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node -or [int]((& node -p 'process.versions.node.split(".")[0]') | Select-Object -Last 1) -lt 20) {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw 'Install Node.js 20+ from https://nodejs.org and rerun this installer.' }
    & winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) { throw 'Node.js installation failed.' }
    $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js is not on PATH; reopen the terminal and rerun.' }
$EnginePath = [IO.Path]::GetFullPath($EnginePath)
& node (Join-Path $projectRoot 'scripts\init-workspace.mjs') all --engine $EnginePath --work $projectRoot
if ($LASTEXITCODE -ne 0) { throw 'Setup failed. No skill was marked installed. Fix the reported step and rerun.' }
foreach ($target in $Targets) {
    New-Item -ItemType Directory -Path $target -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $skillSource 'references') -Destination $target -Recurse -Force
    Copy-Item -LiteralPath (Join-Path $skillSource 'SKILL.md') -Destination (Join-Path $target 'WORKFLOW.md') -Force
    $guide = @"
---
name: amirho3einai-clips
description: Create 3D explainer shorts with the local Remotion engine, uploaded narration or an optional persistent Google voice.
---

# amirho3einai clips

Project root: $projectRoot
Engine directory: $EnginePath

Read project AGENTS.md, engine/GEMINI.md and this skill's WORKFLOW.md before video work. Resolve stage references from this skill's references directory.
Use the Engine directory above for ALL commands, audio, scenes and output. Check with node "$projectRoot\scripts\check-tools.mjs" --engine "$EnginePath" --work "$projectRoot". Dependencies and both Whisper models were prepared at installation. Do not install mid-production or switch to a different engine.
Use the selected channel's saved voice profile. Ask whether the user supplies audio or wants automatic generation. For automatic narration, ask male/female, offer contrasting samples, then keep the chosen voice and style. Do not silently change the voice or provider.
Reuse supplied choices and approvals. Preserve third-party licenses. Verify output before claiming success.
"@
    [IO.File]::WriteAllText((Join-Path $target 'SKILL.md'), $guide, [Text.UTF8Encoding]::new($false))
    Write-Output "Installed skill: $target"
}
Write-Output 'Installation complete: engine, browser, FFmpeg and both speech models verified.'

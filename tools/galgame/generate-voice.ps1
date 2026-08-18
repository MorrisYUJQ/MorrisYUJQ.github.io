[CmdletBinding()]
param(
    [ValidateSet("CreateModel", "Generate")]
    [string]$Mode = "Generate",

    [string]$SamplesDirectory = (Join-Path $PSScriptRoot "private"),
    [string]$DataFile = (Join-Path (Split-Path $PSScriptRoot -Parent | Split-Path -Parent) "_data\galgame.json"),
    [string]$OutputDirectory = (Join-Path (Split-Path $PSScriptRoot -Parent | Split-Path -Parent) "assets\galgame\audio"),
    [string]$ModelTitle = "Private licensed character voice",
    [switch]$Force
)

$ErrorActionPreference = "Stop"

if (-not $env:FISH_API_KEY) {
    throw "Set FISH_API_KEY in the current shell before running this script."
}

$workDirectory = Join-Path $PSScriptRoot "work"
New-Item -ItemType Directory -Force -Path $workDirectory | Out-Null

if ($Mode -eq "CreateModel") {
    $samples = Get-ChildItem -LiteralPath $SamplesDirectory -File |
        Where-Object { $_.Extension -in @(".ogg", ".wav", ".mp3", ".m4a") }
    if (-not $samples) {
        throw "No supported voice samples were found in $SamplesDirectory"
    }

    $responsePath = Join-Path $workDirectory "fish-model-response.json"
    $arguments = @(
        "--silent", "--show-error", "--fail-with-body",
        "--request", "POST", "https://api.fish.audio/model",
        "--header", "Authorization: Bearer $($env:FISH_API_KEY)",
        "--form", "type=tts",
        "--form", "title=$ModelTitle",
        "--form", "description=Licensed private character voice for a personal homepage",
        "--form", "visibility=private",
        "--form", "train_mode=fast"
    )
    foreach ($sample in $samples) {
        $arguments += @("--form", "voices=@$($sample.FullName)")
    }
    $arguments += @("--output", $responsePath)

    & curl.exe @arguments
    if ($LASTEXITCODE -ne 0) {
        throw "Fish Audio model creation failed."
    }

    $model = Get-Content -LiteralPath $responsePath -Raw | ConvertFrom-Json
    $modelId = if ($model._id) { $model._id } else { $model.id }
    if (-not $modelId) {
        throw "Fish Audio returned no model id. Inspect $responsePath"
    }

    Write-Host "Private model created. Set FISH_VOICE_MODEL_ID=$modelId before generation."
    exit 0
}

if (-not $env:FISH_VOICE_MODEL_ID) {
    throw "Set FISH_VOICE_MODEL_ID to the private Fish Audio model id."
}
if (-not (Test-Path -LiteralPath $DataFile)) {
    throw "Dialogue data was not found: $DataFile"
}

New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$data = [System.IO.File]::ReadAllText($DataFile, [System.Text.Encoding]::UTF8) |
    ConvertFrom-Json

$lines = @($data.intro) + @(
    $data.topics | ForEach-Object { $_.questions | ForEach-Object { $_.answer } }
)

foreach ($line in $lines) {
    if (-not $line.audio -or -not $line.ja) {
        continue
    }

    $outputPath = Join-Path $OutputDirectory $line.audio
    if ((Test-Path -LiteralPath $outputPath) -and -not $Force) {
        Write-Host "Skip existing $($line.audio)"
        continue
    }

    $payloadPath = Join-Path $workDirectory "tts-payload.json"
    $payload = @{
        text = $line.ja
        reference_id = $env:FISH_VOICE_MODEL_ID
        format = "mp3"
        mp3_bitrate = 128
        normalize = $true
        prosody = @{ speed = 0.96; volume = 0 }
    } | ConvertTo-Json -Depth 5 -Compress
    [System.IO.File]::WriteAllText(
        $payloadPath,
        $payload,
        (New-Object System.Text.UTF8Encoding($false))
    )

    & curl.exe --silent --show-error --fail-with-body `
        --request POST "https://api.fish.audio/v1/tts" `
        --header "Authorization: Bearer $($env:FISH_API_KEY)" `
        --header "Content-Type: application/json" `
        --header "model: s2-pro" `
        --data-binary "@$payloadPath" `
        --output $outputPath
    if ($LASTEXITCODE -ne 0) {
        throw "Fish Audio generation failed for $($line.audio)"
    }
    Write-Host "Generated $($line.audio)"
}

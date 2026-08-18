param(
    [string]$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")),
    [string]$OutputRoot = (Join-Path $ProjectRoot "_site")
)

$ErrorActionPreference = "Stop"

$layoutPath = Join-Path $ProjectRoot "_layouts\galgame.html"
$pagePath = Join-Path $ProjectRoot "_pages\about.md"
$dataPath = Join-Path $ProjectRoot "_data\galgame.json"
$outputPath = Join-Path $OutputRoot "index.html"
$editorSourcePath = Join-Path $ProjectRoot "_pages\sora-editor.html"
$editorOutputPath = Join-Path $OutputRoot "sora-editor\index.html"

$layout = Get-Content -LiteralPath $layoutPath -Raw -Encoding UTF8
$page = Get-Content -LiteralPath $pagePath -Raw -Encoding UTF8
$dataText = Get-Content -LiteralPath $dataPath -Raw -Encoding UTF8
$data = $dataText | ConvertFrom-Json

if (Test-Path -LiteralPath $outputPath) {
    $existing = Get-Content -LiteralPath $outputPath -Raw -Encoding UTF8
    $headMatch = [regex]::Match($existing, '(?s)<head>.*?</head>')
}

if ($headMatch.Success) {
    $head = $headMatch.Value -replace '(?s)\s*<link rel="stylesheet" href="/assets/css/galgame-v2\.css[^>]*>', ''
    $pageTitle = [regex]::Match($page, '(?m)^title:\s*"([^"]+)"').Groups[1].Value
    $pageExcerpt = [regex]::Match($page, '(?m)^excerpt:\s*"([^"]+)"').Groups[1].Value
    if ($pageTitle) {
        $head = [regex]::Replace($head, '(?s)<title>.*?</title>', "<title>$pageTitle</title>", 1)
        $head = [regex]::Replace($head, '<meta property="og:title" content="[^"]*">', "<meta property=`"og:title`" content=`"$pageTitle`">", 1)
    }
    if ($pageExcerpt) {
        $head = [regex]::Replace($head, '<meta property="og:description" content="[^"]*">', "<meta property=`"og:description`" content=`"$pageExcerpt`">", 1)
    }
    $head = $head.Replace('/assets/galgame/backgrounds/night-plaza.png', '/assets/galgame/backgrounds/night-street.png')
    $head = [regex]::Replace($head, '/assets/galgame/character/sprites/neutral\.png\?v=[^"]+', "/assets/galgame/character/sprites/neutral.png?v=$($data.character.assetVersion)")
    $styleLink = "    <link rel=`"stylesheet`" href=`"/assets/css/galgame-v2.css?v=$($data.character.assetVersion)`">`r`n"
    $head = $head -replace '</head>', ($styleLink + '  </head>')
    $layout = [regex]::Replace($layout, '(?s)<head>.*?</head>', [System.Text.RegularExpressions.MatchEvaluator]{ param($match) $head }, 1)
} else {
    $layout = $layout -replace '\{% include head\.html %\}', '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    $layout = $layout -replace '\{% include head/custom\.html %\}', '<meta name="baseurl" content="">'
}

$topicButtons = foreach ($topic in $data.topics) {
    "            <button type=`"button`" data-story-topic=`"$($topic.id)`">$($topic.number) · $($topic.label)</button>"
}
$layout = [regex]::Replace(
    $layout,
    '(?s)\s*\{% for topic in site\.data\.galgame\.topics %\}.*?\{% endfor %\}',
    "`r`n" + ($topicButtons -join "`r`n")
)

$content = [regex]::Replace($page, '(?s)\A---\s*.*?\s*---\s*', '')
$layout = $layout.Replace('{{ content }}', $content.Trim())
$layout = $layout.Replace("{{ site.time | date: '%Y' }}", (Get-Date).Year.ToString())
$layout = [regex]::Replace($layout, "\{\{\s*'([^']+)'\s*\|\s*relative_url\s*\}\}", '$1')
$layout = [regex]::Replace($layout, '\?v=\{\{\s*site\.data\.galgame\.character\.assetVersion\s*\|\s*url_encode\s*\}\}', "?v=$($data.character.assetVersion)")
$layout = [regex]::Replace(
    $layout,
    '\{\{\s*site\.data\.galgame\s*\|\s*jsonify\s*\}\}',
    [System.Text.RegularExpressions.MatchEvaluator]{ param($match) ($data | ConvertTo-Json -Depth 20 -Compress) }
)

New-Item -ItemType Directory -Force -Path (Join-Path $OutputRoot "assets\css") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $OutputRoot "assets\js") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $OutputRoot "assets\galgame\backgrounds") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $OutputRoot "assets\galgame\character\sprites") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $OutputRoot "assets\galgame\audio") | Out-Null
Copy-Item -LiteralPath (Join-Path $ProjectRoot "assets\css\galgame-v2.css") -Destination (Join-Path $OutputRoot "assets\css\galgame-v2.css") -Force
Copy-Item -LiteralPath (Join-Path $ProjectRoot "assets\js\galgame.js") -Destination (Join-Path $OutputRoot "assets\js\galgame.js") -Force
Copy-Item -LiteralPath (Join-Path $ProjectRoot "assets\css\sora-editor.css") -Destination (Join-Path $OutputRoot "assets\css\sora-editor.css") -Force
Copy-Item -LiteralPath (Join-Path $ProjectRoot "assets\js\sora-editor.js") -Destination (Join-Path $OutputRoot "assets\js\sora-editor.js") -Force
Copy-Item -Path (Join-Path $ProjectRoot "assets\galgame\backgrounds\*") -Destination (Join-Path $OutputRoot "assets\galgame\backgrounds") -Force
Copy-Item -Path (Join-Path $ProjectRoot "assets\galgame\character\sprites\*") -Destination (Join-Path $OutputRoot "assets\galgame\character\sprites") -Force
if (Test-Path -LiteralPath (Join-Path $ProjectRoot "assets\galgame\audio")) {
    Copy-Item -Path (Join-Path $ProjectRoot "assets\galgame\audio\*") -Destination (Join-Path $OutputRoot "assets\galgame\audio") -Force
}
[System.IO.File]::WriteAllText($outputPath, $layout, [System.Text.UTF8Encoding]::new($false))

$editor = Get-Content -LiteralPath $editorSourcePath -Raw -Encoding UTF8
$editor = [regex]::Replace($editor, '(?s)\A---\s*.*?\s*---\s*', '')
$editor = [regex]::Replace($editor, "\{\{\s*'([^']+)'\s*\|\s*relative_url\s*\}\}", '$1')
$editor = [regex]::Replace($editor, '\?v=\{\{\s*site\.data\.galgame\.character\.assetVersion\s*\|\s*url_encode\s*\}\}', "?v=$($data.character.assetVersion)")
$editor = [regex]::Replace(
    $editor,
    '\{\{\s*site\.data\.galgame\s*\|\s*jsonify\s*\}\}',
    [System.Text.RegularExpressions.MatchEvaluator]{ param($match) ($data | ConvertTo-Json -Depth 20 -Compress) }
)
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $editorOutputPath) | Out-Null
[System.IO.File]::WriteAllText($editorOutputPath, $editor, [System.Text.UTF8Encoding]::new($false))

Write-Host "Preview built at $outputPath"
Write-Host "Editor built at $editorOutputPath"

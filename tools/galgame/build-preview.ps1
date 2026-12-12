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

# Resolve the homepage head from source, even for a clean preview build.
$config = Get-Content -LiteralPath (Join-Path $ProjectRoot "_config.yml") -Raw -Encoding UTF8
$siteUrl = [regex]::Match($config, '(?m)^url\s*:\s*"([^"]+)"').Groups[1].Value
$siteTitle = [regex]::Match($config, '(?m)^title\s*:\s*"([^"]+)"').Groups[1].Value
$author = [regex]::Match($config, '(?m)^  name\s*:\s*"([^"]+)"').Groups[1].Value
$github = [regex]::Match($config, '(?m)^  github\s*:\s*"([^"]+)"').Groups[1].Value
$pageTitle = [regex]::Match($page, '(?m)^title:\s*"([^"]+)"').Groups[1].Value
$pageExcerpt = [regex]::Match($page, '(?m)^excerpt:\s*"([^"]+)"').Groups[1].Value
$custom = Get-Content -LiteralPath (Join-Path $ProjectRoot "_includes\head\custom.html") -Raw -Encoding UTF8
$custom = [regex]::Match($custom, '(?s)\{% if page.galgame %\}\s*(<link rel="preload".*?)\{% else %\}').Groups[1].Value
$custom = $custom.Replace("{{ '/' | absolute_url | jsonify }}", (ConvertTo-Json "$siteUrl/"))
$custom = $custom.Replace('{{ page.title | jsonify }}', (ConvertTo-Json $pageTitle))
$custom = $custom.Replace('{{ site.author.name | jsonify }}', (ConvertTo-Json $author))
$custom = $custom.Replace('{{ site.author.name | escape }}', $author).Replace('{{ site.author.github }}', $github)
$custom = [regex]::Replace($custom, "\{\{ '([^']+)' \| absolute_url \}\}", ($siteUrl + '$1'))
$head = @"
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>$pageTitle</title>
<link rel="canonical" href="$siteUrl/">
<meta name="description" content="$pageExcerpt">
<meta property="og:title" content="$pageTitle">
<meta property="og:site_name" content="$siteTitle">
<meta property="og:description" content="$pageExcerpt">
<meta property="og:url" content="$siteUrl/">
<meta name="theme-color" content="#07111f">
<link rel="manifest" href="/images/site.webmanifest">
"@
$layout = $layout.Replace('{% include head.html %}', $head).Replace('{% include head/custom.html %}', $custom)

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
New-Item -ItemType Directory -Force -Path (Join-Path $OutputRoot "assets\galgame\character\library") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $OutputRoot "assets\galgame\audio") | Out-Null
Copy-Item -LiteralPath (Join-Path $ProjectRoot "assets\css\galgame-v2.css") -Destination (Join-Path $OutputRoot "assets\css\galgame-v2.css") -Force
Copy-Item -LiteralPath (Join-Path $ProjectRoot "assets\js\galgame.js") -Destination (Join-Path $OutputRoot "assets\js\galgame.js") -Force
Copy-Item -LiteralPath (Join-Path $ProjectRoot "assets\css\sora-editor.css") -Destination (Join-Path $OutputRoot "assets\css\sora-editor.css") -Force
Copy-Item -LiteralPath (Join-Path $ProjectRoot "assets\js\sora-editor.js") -Destination (Join-Path $OutputRoot "assets\js\sora-editor.js") -Force
Copy-Item -Path (Join-Path $ProjectRoot "assets\galgame\backgrounds\*") -Destination (Join-Path $OutputRoot "assets\galgame\backgrounds") -Force
Copy-Item -Path (Join-Path $ProjectRoot "assets\galgame\character\sprites\*") -Destination (Join-Path $OutputRoot "assets\galgame\character\sprites") -Force
Copy-Item -Path (Join-Path $ProjectRoot "assets\galgame\character\library\*") -Destination (Join-Path $OutputRoot "assets\galgame\character\library") -Recurse -Force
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

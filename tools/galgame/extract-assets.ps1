[CmdletBinding()]
param(
    [string]$GameRoot,

    [string]$GarbroRoot,

    [string]$WorkRoot = (Join-Path $PSScriptRoot "work"),
    [string]$SiteRoot = (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent),

    [switch]$ComposeOnly
)

$ErrorActionPreference = "Stop"

$console = $null
$converter = $null
$archiveRoot = $null
if (-not $ComposeOnly) {
    if ([string]::IsNullOrWhiteSpace($GameRoot) -or
        [string]::IsNullOrWhiteSpace($GarbroRoot)) {
        throw "GameRoot and GarbroRoot are required unless -ComposeOnly is used."
    }

    $console = Join-Path $GarbroRoot "GARbro.Console.exe"
    $converter = Join-Path $GarbroRoot "Image.Convert.exe"
    $archiveRoot = Join-Path $GameRoot "Archive"

    foreach ($path in @($console, $converter, $archiveRoot)) {
        if (-not (Test-Path -LiteralPath $path)) {
            throw "Required path was not found: $path"
        }
    }
}

function Export-ArchiveEntries {
    param(
        [string]$ArchiveName,
        [string[]]$Entries,
        [string]$OutputDirectory
    )

    New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
    Push-Location $OutputDirectory
    try {
        & $console (Join-Path $archiveRoot $ArchiveName) @Entries
        if ($LASTEXITCODE -ne 0) {
            throw "GARbro failed while reading $ArchiveName"
        }
    }
    finally {
        Pop-Location
    }
}

function Convert-CbgDirectory {
    param([string]$Directory)

    $rawFiles = Get-ChildItem -LiteralPath $Directory -File |
        Where-Object { [string]::IsNullOrEmpty($_.Extension) }
    if (-not $rawFiles) {
        return
    }

    Push-Location $Directory
    try {
        & $converter -t png @($rawFiles.FullName)
        if ($LASTEXITCODE -ne 0) {
            throw "Image conversion failed in $Directory"
        }
    }
    finally {
        Pop-Location
    }
}

function Convert-BgiAudio {
    param([string]$InputPath)

    $bytes = [System.IO.File]::ReadAllBytes($InputPath)
    if ($bytes.Length -lt 12 -or [Text.Encoding]::ASCII.GetString($bytes, 4, 4) -ne "bw  ") {
        throw "Not a BGI audio container: $InputPath"
    }

    $headerSize = [BitConverter]::ToUInt32($bytes, 0)
    $payloadSize = [BitConverter]::ToUInt32($bytes, 8)
    if ($headerSize + $payloadSize -gt $bytes.Length) {
        throw "Truncated BGI audio container: $InputPath"
    }

    $outputPath = "$InputPath.ogg"
    [System.IO.File]::WriteAllBytes(
        $outputPath,
        $bytes[$headerSize..($headerSize + $payloadSize - 1)]
    )
    return $outputPath
}

Add-Type -AssemblyName System.Drawing
if (-not ("GalgameSpriteComposer" -as [type])) {
    $drawingCommon = Join-Path $PSHOME "System.Drawing.Common.dll"
    $drawingAssemblies = if (Test-Path -LiteralPath $drawingCommon) {
        @(
            $drawingCommon,
            (Join-Path $PSHOME "System.Drawing.Primitives.dll"),
            (Join-Path $PSHOME "System.Private.Windows.Core.dll"),
            (Join-Path $PSHOME "System.Private.Windows.GdiPlus.dll")
        )
    }
    else {
        @("System.Drawing")
    }
    Add-Type -ReferencedAssemblies $drawingAssemblies -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;

public static class GalgameSpriteComposer
{
    private const int FaceWidth = 1095;
    private const int FaceHeight = 606;

    private static Bitmap CopyFaceFrame(Bitmap source, int frameIndex)
    {
        Bitmap frame = new Bitmap(FaceWidth, FaceHeight, PixelFormat.Format32bppArgb);
        using (Graphics graphics = Graphics.FromImage(frame))
        {
            graphics.Clear(Color.Transparent);
            graphics.CompositingMode = CompositingMode.SourceCopy;
            Rectangle targetArea = new Rectangle(0, 0, FaceWidth, FaceHeight);
            Rectangle sourceArea = new Rectangle(
                0,
                frameIndex * FaceHeight,
                FaceWidth,
                FaceHeight
            );
            graphics.DrawImage(source, targetArea, sourceArea, GraphicsUnit.Pixel);
        }
        return frame;
    }

    public static void Export(
        string bodyPath,
        string blushPath,
        string eyesPath,
        string mouthPath,
        string hairPath,
        string browsPath,
        int blinkFrame,
        string outputPath)
    {
        using (Bitmap body = (Bitmap)Image.FromFile(bodyPath))
        using (Bitmap blushSource = (Bitmap)Image.FromFile(blushPath))
        using (Bitmap eyesSource = (Bitmap)Image.FromFile(eyesPath))
        using (Bitmap mouthSource = (Bitmap)Image.FromFile(mouthPath))
        using (Bitmap hairSource = (Bitmap)Image.FromFile(hairPath))
        using (Bitmap browsSource = (Bitmap)Image.FromFile(browsPath))
        using (Bitmap blush = CopyFaceFrame(blushSource, 0))
        using (Bitmap eyes = CopyFaceFrame(eyesSource, blinkFrame))
        using (Bitmap mouth = CopyFaceFrame(mouthSource, 0))
        using (Bitmap hair = CopyFaceFrame(hairSource, 0))
        using (Bitmap brows = CopyFaceFrame(browsSource, 0))
        using (Bitmap face = new Bitmap(FaceWidth, FaceHeight, PixelFormat.Format32bppArgb))
        using (Bitmap target = new Bitmap(body.Width, body.Height, PixelFormat.Format32bppArgb))
        {
            using (Graphics graphics = Graphics.FromImage(face))
            {
                graphics.Clear(Color.Transparent);
                graphics.CompositingMode = CompositingMode.SourceOver;
                graphics.CompositingQuality = CompositingQuality.GammaCorrected;
                graphics.DrawImageUnscaled(blush, 0, 0);
                graphics.DrawImageUnscaled(eyes, 0, 0);
                graphics.DrawImageUnscaled(mouth, 0, 0);
                graphics.DrawImageUnscaled(brows, 0, 0);
            }
            using (Graphics graphics = Graphics.FromImage(target))
            {
                graphics.Clear(Color.Transparent);
                graphics.CompositingMode = CompositingMode.SourceOver;
                graphics.CompositingQuality = CompositingQuality.GammaCorrected;
                graphics.DrawImageUnscaled(body, 0, 0);
                graphics.DrawImageUnscaled(face, 0, 0);
                graphics.DrawImageUnscaled(hair, 0, 0);
            }
            target.Save(outputPath, ImageFormat.Png);
        }
    }
}
"@
}

function Export-CompositeSprite {
    param(
        [string]$BodyPath,
        [string]$BlushPath,
        [string]$EyesPath,
        [string]$MouthPath,
        [string]$HairPath,
        [string]$BrowsPath,
        [int]$BlinkFrame = 0,
        [string]$OutputPath
    )

    $temporaryPath = Join-Path ([System.IO.Path]::GetTempPath()) `
        "$([System.IO.Path]::GetRandomFileName()).png"
    try {
        [GalgameSpriteComposer]::Export(
            $BodyPath,
            $BlushPath,
            $EyesPath,
            $MouthPath,
            $HairPath,
            $BrowsPath,
            $BlinkFrame,
            $temporaryPath
        )
        Move-Item -LiteralPath $temporaryPath -Destination $OutputPath -Force
    }
    finally {
        if (Test-Path -LiteralPath $temporaryPath) {
            Remove-Item -LiteralPath $temporaryPath -Force
        }
    }
}

$spriteDir = Join-Path $WorkRoot "sora-sprites"
$faceDir = Join-Path $WorkRoot "sora-faces"
$backgroundDir = Join-Path $WorkRoot "backgrounds"
$voiceDir = Join-Path $WorkRoot "private-voice-samples"

if (-not $ComposeOnly) {
    Export-ArchiveEntries "data02300.arc" @("so01pa_l") $spriteDir
    Export-ArchiveEntries "data02310.arc" @(
        "so01_l_h",
        "so01_l_r_00", "so01_l_r_01", "so01_l_r_02",
        "so01_l_d_a02", "so01_l_m_a02", "so01_l_s_a02",
        "so01_l_d_a04", "so01_l_m_a04", "so01_l_s_a04",
        "so01_l_d_a05", "so01_l_m_a05", "so01_l_s_a05",
        "so01_l_d_a06", "so01_l_m_a06", "so01_l_s_a06",
        "so01_l_d_a11", "so01_l_m_a11", "so01_l_s_a11",
        "so01_l_d_a15", "so01_l_m_a15", "so01_l_s_a15"
    ) $faceDir
    Export-ArchiveEntries "data02100.arc" @("pc_bg_41c") $backgroundDir
    Export-ArchiveEntries "data04001.arc" @(
        "so_0001", "so_0005", "so_0009", "so_0014", "so_0016", "so_0019",
        "so_0024", "so_0028", "so_0030", "so_0032", "so_0050", "so_0053",
        "so_0056", "so_0062", "so_0063", "so_0065", "so_0067", "so_0068"
    ) $voiceDir

    Convert-CbgDirectory $spriteDir
    Convert-CbgDirectory $faceDir
    Convert-CbgDirectory $backgroundDir

    Get-ChildItem -LiteralPath $voiceDir -File |
        Where-Object { [string]::IsNullOrEmpty($_.Extension) } |
        ForEach-Object { Convert-BgiAudio $_.FullName | Out-Null }
}

$publicCharacter = Join-Path $SiteRoot "assets\galgame\character"
$publicSprites = Join-Path $publicCharacter "sprites"
$publicBackgrounds = Join-Path $SiteRoot "assets\galgame\backgrounds"
New-Item -ItemType Directory -Force -Path $publicSprites, $publicBackgrounds | Out-Null

if (-not $ComposeOnly) {
    Copy-Item -LiteralPath (Join-Path $backgroundDir "pc_bg_41c.png") `
        -Destination (Join-Path $publicBackgrounds "night-plaza.png") -Force
}

$expressionMap = @{
    neutral = "a02"
    thoughtful = "a04"
    smile = "a05"
    soft = "a06"
    surprised = "a11"
    happy = "a15"
}
$blushMap = @{
    neutral = "00"
    thoughtful = "00"
    smile = "01"
    soft = "00"
    surprised = "00"
    happy = "01"
}
foreach ($name in $expressionMap.Keys) {
    $code = $expressionMap[$name]
    $blush = $blushMap[$name]
    $blinkFrames = @(
        @{ Suffix = ""; Frame = 0 },
        @{ Suffix = "-blink-half"; Frame = 1 },
        @{ Suffix = "-blink-closed"; Frame = 2 }
    )
    foreach ($blink in $blinkFrames) {
        Export-CompositeSprite `
            -BodyPath (Join-Path $spriteDir "so01pa_l.png") `
            -BlushPath (Join-Path $faceDir "so01_l_r_$blush.png") `
            -EyesPath (Join-Path $faceDir "so01_l_d_$code.png") `
            -MouthPath (Join-Path $faceDir "so01_l_m_$code.png") `
            -HairPath (Join-Path $faceDir "so01_l_h.png") `
            -BrowsPath (Join-Path $faceDir "so01_l_s_$code.png") `
            -BlinkFrame $blink.Frame `
            -OutputPath (Join-Path $publicSprites "$name$($blink.Suffix).png")
    }
}

$hashPath = Join-Path $PSScriptRoot "asset-hashes.sha256"
$hashLines = Get-ChildItem -LiteralPath (Join-Path $SiteRoot "assets\galgame") -File -Recurse |
    Sort-Object FullName |
    ForEach-Object {
        $hash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        $relativePath = $_.FullName.Substring($SiteRoot.Length + 1).Replace("\", "/")
        "$hash  $relativePath"
    }
[System.IO.File]::WriteAllLines($hashPath, $hashLines, [System.Text.Encoding]::ASCII)

Write-Host "Public derivatives and hashes were refreshed."
Write-Host "Private voice samples remain in $voiceDir"

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string[]]$Path,

    [string[]]$Command,

    [string]$Contains
)

$ErrorActionPreference = "Stop"
$magic = [System.Text.Encoding]::ASCII.GetBytes("BurikoCompiledScriptVer1.00`0")
$shiftJis = [System.Text.Encoding]::GetEncoding(932)
$commandNames = @{
    0x01A = "function_call"
    0x01C = "function_call"
    0x110 = "wait"
    0x140 = "say"
    0x180 = "sound"
    0x185 = "image_hide"
    0x186 = "effect"
    0x1A0 = "sound_effect"
    0x1B2 = "character_action"
    0x230 = "motion"
    0x240 = "background"
    0x260 = "background"
    0x261 = "background_transition"
    0x268 = "fade_to_black"
    0x269 = "transition"
    0x280 = "sprite"
    0x288 = "sprite_hide"
    0x28A = "sprite_hide_all"
    0x340 = "motion_timing"
}

function Read-UInt32 {
    param([byte[]]$Data, [int]$Offset)
    return [BitConverter]::ToUInt32($Data, $Offset)
}

function Read-Int32 {
    param([byte[]]$Data, [int]$Offset)
    return [BitConverter]::ToInt32($Data, $Offset)
}

function Read-SjisString {
    param([byte[]]$Data, [int]$Offset)
    $end = $Offset
    while ($end -lt $Data.Length -and $Data[$end] -ne 0) {
        $end++
    }
    return $shiftJis.GetString($Data, $Offset, $end - $Offset)
}

function Test-Magic {
    param([byte[]]$Data)
    if ($Data.Length -lt $magic.Length) {
        return $false
    }
    for ($index = 0; $index -lt $magic.Length; $index++) {
        if ($Data[$index] -ne $magic[$index]) {
            return $false
        }
    }
    return $true
}

function Read-BgiCommands {
    param([System.IO.FileInfo]$File)

    $data = [System.IO.File]::ReadAllBytes($File.FullName)
    if (-not (Test-Magic -Data $data)) {
        return
    }

    $headerSize = Read-UInt32 -Data $data -Offset $magic.Length
    $bodyStart = $headerSize + 0x1C
    $cursor = $bodyStart
    $end = $data.Length
    $headerCursor = $magic.Length + 4
    $namespaceCount = Read-UInt32 -Data $data -Offset $headerCursor
    $headerCursor += 4
    for ($index = 0; $index -lt $namespaceCount; $index++) {
        while ($data[$headerCursor] -ne 0) {
            $headerCursor++
        }
        $headerCursor++
    }
    $functionByAddress = @{}
    $functionCount = Read-UInt32 -Data $data -Offset $headerCursor
    $headerCursor += 4
    for ($index = 0; $index -lt $functionCount; $index++) {
        $name = Read-SjisString -Data $data -Offset $headerCursor
        $headerCursor += $shiftJis.GetByteCount($name) + 1
        $functionAddress = Read-UInt32 -Data $data -Offset $headerCursor
        $headerCursor += 4
        $functionByAddress[$bodyStart + $functionAddress - 0x1C] = $name
    }
    $arguments = [System.Collections.Generic.List[object]]::new()
    $sourceFile = $null
    $sourceLine = $null
    $currentFunction = $null

    while ($cursor -lt $end) {
        $address = $cursor
        if ($functionByAddress.ContainsKey($address)) {
            $currentFunction = $functionByAddress[$address]
        }
        $opcode = Read-UInt32 -Data $data -Offset $cursor
        $cursor += 4
        if ($opcode -gt 0x5FF) {
            break
        }

        if ($opcode -eq 0x7F) {
            $sourceFile = Read-SjisString -Data $data `
                -Offset (Read-UInt32 -Data $data -Offset $cursor)
            $sourceLine = Read-UInt32 -Data $data -Offset ($cursor + 4)
            $cursor += 8
            continue
        }
        if ($opcode -eq 0) {
            $arguments.Add((Read-Int32 -Data $data -Offset $cursor))
            $cursor += 4
            continue
        }
        if ($opcode -eq 1) {
            $arguments.Add(@{ address = Read-Int32 -Data $data -Offset $cursor })
            $cursor += 4
            continue
        }
        if ($opcode -eq 2) {
            $arguments.Add("arg2")
            continue
        }
        if ($opcode -eq 3) {
            $arguments.Add((Read-SjisString -Data $data `
                -Offset (Read-UInt32 -Data $data -Offset $cursor)))
            $cursor += 4
            continue
        }
        if ($opcode -eq 0x19) {
            $cursor += 4
        }
        elseif ($opcode -ge 0x20 -and $opcode -le 0x3A) {
            if ($opcode -in 0x28, 0x3A -and $arguments.Count -ge 1) {
                $value = $arguments[$arguments.Count - 1]
                $arguments.RemoveAt($arguments.Count - 1)
                if ($value -is [int]) {
                    $arguments.Add($(if ($opcode -eq 0x28) { -bnot $value } else { [int]($value -eq 0) }))
                }
                else {
                    $arguments.Add(@{ expression = @("0x{0:x}" -f $opcode, $value) })
                }
                continue
            }
            if ($arguments.Count -lt 2) {
                continue
            }
            $right = $arguments[$arguments.Count - 1]
            $arguments.RemoveAt($arguments.Count - 1)
            $left = $arguments[$arguments.Count - 1]
            $arguments.RemoveAt($arguments.Count - 1)
            if ($left -is [int] -and $right -is [int]) {
                $value = switch ($opcode) {
                    0x20 { $left + $right }
                    0x21 { $left - $right }
                    0x22 { $left * $right }
                    0x23 { [int]($left / $right) }
                    0x24 { $left % $right }
                    0x25 { $left -band $right }
                    0x26 { $left -bor $right }
                    0x27 { $left -bxor $right }
                    0x29 { $left -shl $right }
                    0x2A { [uint32]$left -shr $right }
                    0x2B { $left -shr $right }
                    0x30 { [int]($left -eq $right) }
                    0x31 { [int]($left -ne $right) }
                    0x32 { [int]($left -le $right) }
                    0x33 { [int]($left -ge $right) }
                    0x34 { [int]($left -lt $right) }
                    0x35 { [int]($left -gt $right) }
                    0x38 { [int]([bool]$left -and [bool]$right) }
                    0x39 { [int]([bool]$left -or [bool]$right) }
                    default { @{ expression = @("0x{0:x}" -f $opcode, $left, $right) } }
                }
                $arguments.Add($value)
            }
            else {
                $arguments.Add(@{ expression = @("0x{0:x}" -f $opcode, $left, $right) })
            }
            continue
        }

        $opcodeKey = [int]$opcode
        $name = if ($commandNames.ContainsKey($opcodeKey)) {
            $commandNames[$opcodeKey]
        }
        else {
            "unknown"
        }
        $record = [ordered]@{
            script = $File.Name
            address = $address
            source = $sourceFile
            line = $sourceLine
            function = $currentFunction
            opcode = "0x{0:x3}" -f $opcode
            command = $name
            args = @($arguments)
        }
        $json = $record | ConvertTo-Json -Compress -Depth 8
        $argumentJson = $record.args | ConvertTo-Json -Compress -Depth 8
        if ($null -eq $argumentJson) {
            $argumentJson = "[]"
        }
        if ((-not $Command -or $name -in $Command) -and
            (-not $Contains -or $argumentJson.IndexOf(
                $Contains,
                [System.StringComparison]::OrdinalIgnoreCase
            ) -ge 0)) {
            $json
        }

        $arguments.Clear()
        $sourceFile = $null
        $sourceLine = $null
    }
}

$files = foreach ($item in $Path) {
    $resolved = Get-Item -LiteralPath $item
    if ($resolved.PSIsContainer) {
        Get-ChildItem -LiteralPath $resolved.FullName -File |
            Where-Object { -not $_.Extension }
    }
    else {
        $resolved
    }
}

foreach ($file in $files | Sort-Object FullName -Unique) {
    try {
        Read-BgiCommands -File $file
    }
    catch {
        Write-Warning "Could not inspect $($file.FullName): $($_.Exception.Message)"
    }
}

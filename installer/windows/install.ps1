param(
    [string]$Version = "v0.8.3"
)

$ErrorActionPreference = "Stop"

$ver = $Version.TrimStart("v")
$repo = "cinderflaer/jvstus"
$zipName = "jvstus-$ver-windows-x86_64.zip"
$baseUrl = "https://github.com/$repo/releases/download/v$ver"
$installDir = Join-Path $env:LOCALAPPDATA "Programs\jvstus"

$tmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("jvstus-install-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $tmpDir | Out-Null

try {
    $zipPath = Join-Path $tmpDir $zipName
    $sumsPath = Join-Path $tmpDir "SHA256SUMS.txt"

    Write-Host "Downloading $zipName..."
    Invoke-WebRequest -UseBasicParsing -Uri "$baseUrl/$zipName" -OutFile $zipPath
    Invoke-WebRequest -UseBasicParsing -Uri "$baseUrl/SHA256SUMS.txt" -OutFile $sumsPath

    $expectedLine = Get-Content $sumsPath | Where-Object { $_ -match "\s+\*?$([regex]::Escape($zipName))$" } | Select-Object -First 1
    if (-not $expectedLine) {
        throw "Could not find SHA-256 entry for $zipName in SHA256SUMS.txt"
    }
    $expectedHash = ($expectedLine -split "\s+")[0].ToUpperInvariant()
    $actualHash = (Get-FileHash -Algorithm SHA256 -Path $zipPath).Hash.ToUpperInvariant()
    if ($actualHash -ne $expectedHash) {
        throw "SHA-256 mismatch for $zipName (expected $expectedHash, got $actualHash)"
    }
    Write-Host "SHA-256 verified."

    $extractDir = Join-Path $tmpDir "extract"
    Expand-Archive -Path $zipPath -DestinationPath $extractDir -Force

    if (Test-Path $installDir) {
        Remove-Item -Recurse -Force $installDir
    }
    New-Item -ItemType Directory -Path $installDir -Force | Out-Null
    Copy-Item -Recurse -Force (Join-Path $extractDir "*") $installDir

    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    $parts = @()
    if ($userPath) {
        $parts = $userPath -split ";" | Where-Object { $_ -ne "" }
    }
    if (-not ($parts | Where-Object { $_.TrimEnd("\") -ieq $installDir.TrimEnd("\") })) {
        $newPath = ($parts + $installDir) -join ";"
        [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
        Write-Host "Added $installDir to User PATH."
    }

    $env:Path = "$installDir;$env:Path"
    $exe = Join-Path $installDir "jvstus.exe"
    $verOut = & $exe --version
    Write-Host "Installed $verOut at $exe"
    Write-Host "Open a new terminal to use 'jvstus' from PATH."
}
finally {
    if (Test-Path $tmpDir) {
        Remove-Item -Recurse -Force $tmpDir
    }
}

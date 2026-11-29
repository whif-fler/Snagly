# Download portable yt-dlp, FFmpeg and FFprobe for Local mode.
# Nothing is installed system-wide and PATH is not changed. The binaries land in
# <repo>\tools, which the local app checks before PATH or winget.

[CmdletBinding()]
param(
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

if ($env:OS -ne 'Windows_NT') {
  throw 'Local mode is Windows-only. Use Docker for Cloud mode instead.'
}

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root = Split-Path -Parent $PSScriptRoot
$toolsDir = if ($env:SNAGLY_TOOLS_DIR) {
  [IO.Path]::GetFullPath($env:SNAGLY_TOOLS_DIR)
} else {
  Join-Path $root 'tools'
}

$ytDest = Join-Path $toolsDir 'yt-dlp.exe'
$ffmpegDest = Join-Path $toolsDir 'ffmpeg.exe'
$ffprobeDest = Join-Path $toolsDir 'ffprobe.exe'

$needYt = $Force -or -not (Test-Path $ytDest)
$needFfmpeg = $Force -or -not (Test-Path $ffmpegDest) -or -not (Test-Path $ffprobeDest)

if (-not $needYt -and -not $needFfmpeg) {
  Write-Host "Tools already exist in $toolsDir"
  Write-Host 'Use -Force to download the latest versions.'
  exit 0
}

New-Item -ItemType Directory -Force -Path $toolsDir | Out-Null
$tempDir = Join-Path ([IO.Path]::GetTempPath()) ("snagly-tools-" + [Guid]::NewGuid())
New-Item -ItemType Directory -Force -Path $tempDir | Out-Null

function Get-Text([string]$Uri) {
  $response = Invoke-WebRequest -Uri $Uri -UseBasicParsing -TimeoutSec 60
  if ($response.Content -is [byte[]]) {
    return [Text.Encoding]::UTF8.GetString($response.Content)
  }
  return [string]$response.Content
}

function Save-File([string]$Uri, [string]$OutFile, [string]$Label) {
  $curl = Get-Command curl.exe -ErrorAction SilentlyContinue
  if ($curl) {
    Write-Host "  downloading $Label..."
    & $curl.Source -L --fail --retry 3 --retry-delay 2 --connect-timeout 30 -o $OutFile $Uri
    if ($LASTEXITCODE -ne 0) {
      throw "$Label download failed (curl exit code $LASTEXITCODE)."
    }
    return
  }
  Invoke-WebRequest -Uri $Uri -OutFile $OutFile -UseBasicParsing -TimeoutSec 1800
}

function Assert-Sha256([string]$File, [string]$Expected, [string]$Label) {
  $actual = (Get-FileHash -Algorithm SHA256 -Path $File).Hash.ToLowerInvariant()
  if ($actual -ne $Expected.Trim().ToLowerInvariant()) {
    throw "$Label checksum mismatch. Delete the download and try again."
  }
}

function Get-FfmpegSource {
  # The project site is often slow. The same builds are attached to GitHub
  # releases, and newer GitHub assets expose a SHA-256 digest.
  try {
    $release = Invoke-RestMethod `
      -Uri 'https://api.github.com/repos/GyanD/codexffmpeg/releases/latest' `
      -Headers @{ 'User-Agent' = 'Snagly-setup' } `
      -TimeoutSec 30
    $asset = $release.assets |
      Where-Object { $_.name -match '^ffmpeg-.*-essentials_build\.zip$' } |
      Select-Object -First 1
    if ($asset -and $asset.digest -match '^sha256:([0-9a-fA-F]{64})$') {
      return [pscustomobject]@{
        Url    = $asset.browser_download_url
        Sha256 = $Matches[1]
        Name   = $asset.name
      }
    }
  } catch {
    # Fall back to the project's stable download and checksum below.
  }

  $url = 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip'
  return [pscustomobject]@{
    Url    = $url
    Sha256 = (Get-Text "$url.sha256").Trim()
    Name   = 'ffmpeg-release-essentials.zip'
  }
}

try {
  if ($needYt) {
    $ytTemp = Join-Path $tempDir 'yt-dlp.exe'
    Save-File 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe' $ytTemp 'yt-dlp'

    $sums = Get-Text 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/SHA2-256SUMS'
    $line = ($sums -split "`r?`n" | Where-Object { $_ -match '\syt-dlp\.exe$' } | Select-Object -First 1)
    if (-not $line) { throw 'Could not find the yt-dlp.exe checksum.' }
    Assert-Sha256 $ytTemp (($line -split '\s+')[0]) 'yt-dlp'
    Move-Item -Force $ytTemp $ytDest
    Write-Host "  Installed $ytDest"
  } else {
    Write-Host "Using existing $ytDest"
  }

  if ($needFfmpeg) {
    $zip = Join-Path $tempDir 'ffmpeg.zip'
    $source = Get-FfmpegSource
    Save-File $source.Url $zip 'FFmpeg (about 115 MB)'

    Assert-Sha256 $zip $source.Sha256 'FFmpeg'

    $unpacked = Join-Path $tempDir 'ffmpeg'
    Expand-Archive -Path $zip -DestinationPath $unpacked -Force
    $ffmpegSource = Get-ChildItem -Path $unpacked -Filter 'ffmpeg.exe' -Recurse | Select-Object -First 1
    $ffprobeSource = Get-ChildItem -Path $unpacked -Filter 'ffprobe.exe' -Recurse | Select-Object -First 1
    if (-not $ffmpegSource -or -not $ffprobeSource) {
      throw 'The FFmpeg archive did not contain ffmpeg.exe and ffprobe.exe.'
    }
    Copy-Item -Force $ffmpegSource.FullName $ffmpegDest
    Copy-Item -Force $ffprobeSource.FullName $ffprobeDest
    Write-Host "  Installed $ffmpegDest"
    Write-Host "  Installed $ffprobeDest"
  } else {
    Write-Host "Using existing $ffmpegDest"
  }

  Write-Host ''
  Write-Host 'Checking the installed tools...'
  & $ytDest --version
  & $ffmpegDest -version 2>&1 | Select-Object -First 1
  & $ffprobeDest -version 2>&1 | Select-Object -First 1

  Write-Host ''
  Write-Host 'Done. Start Snagly with start.bat or:'
  Write-Host '  node server.js'
} finally {
  Remove-Item -Recurse -Force $tempDir -ErrorAction SilentlyContinue
}

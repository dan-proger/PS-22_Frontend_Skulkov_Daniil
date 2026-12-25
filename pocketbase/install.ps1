$ErrorActionPreference = 'Stop'
$archive = Join-Path $PSScriptRoot 'pb-win.zip'
$url = 'https://github.com/pocketbase/pocketbase/releases/download/v0.40.6/pocketbase_0.40.6_windows_amd64.zip'
Invoke-WebRequest -Uri $url -OutFile $archive
if ((Get-FileHash $archive).Hash -ne '33a2a1d255cadded77346fc7f5de37dca21ba4bad0d9cae0235a50b3b703d6d9') {
    throw 'PocketBase checksum mismatch'
}
Expand-Archive -LiteralPath $archive -DestinationPath $PSScriptRoot -Force

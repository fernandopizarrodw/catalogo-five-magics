$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$folder = Join-Path $root 'images/iron_maiden/background'
$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$parameters = New-Object System.Drawing.Imaging.EncoderParameters(1)
$parameters.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]98)
$assets = @(
    @{ Source = '4_5 MAIDEN ANIVERSARIO FMD.png'; Target = 'aniversario-hero-mobile-v1.jpg'; Width = 1440 },
    @{ Source = '16 9 Iron Maiden y Eddie en Buenos Aires.png'; Target = 'aniversario-hero-desktop-v1.jpg'; Width = 1672 }
)
try {
    foreach ($asset in $assets) {
        $sourcePath = Join-Path $folder $asset.Source
        $before = (Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash
        $source = [System.Drawing.Image]::FromFile($sourcePath, $true)
        $height = [int][Math]::Round($source.Height * $asset.Width / $source.Width)
        $bitmap = New-Object System.Drawing.Bitmap($asset.Width, $height)
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        try {
            $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
            $graphics.DrawImage($source, 0, 0, $asset.Width, $height)
            $targetPath = Join-Path $folder $asset.Target
            $bitmap.Save($targetPath, $encoder, $parameters)
        } finally {
            $graphics.Dispose()
            $bitmap.Dispose()
            $source.Dispose()
        }
        if ((Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash -ne $before) { throw 'Original changed' }
        [pscustomobject]@{File=$asset.Target; Bytes=(Get-Item -LiteralPath $targetPath).Length; Width=$asset.Width; Height=$height; OriginalSHA256=$before}
    }
} finally { $parameters.Dispose() }

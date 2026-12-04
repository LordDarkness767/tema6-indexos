# Genera los iconos de la app (assets/images) sin dependencias externas.
# Uso: powershell -ExecutionPolicy Bypass -File scripts/generate-icons.ps1

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root "assets/images"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function New-RoundedPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Get-Font([float]$size) {
  foreach ($name in @("Segoe UI", "Arial", "Verdana")) {
    try {
      return New-Object System.Drawing.Font($name, $size, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    } catch { }
  }
  return New-Object System.Drawing.Font([System.Drawing.FontFamily]::GenericSansSerif, $size, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
}

function Draw-Glyph($g, [float]$size, [float]$cardX, [float]$cardY, [float]$cardW, [System.Drawing.Color]$color) {
  $font = Get-Font ($cardW * 0.62)
  $brush = New-Object System.Drawing.SolidBrush $color
  $format = New-Object System.Drawing.StringFormat
  $format.Alignment = [System.Drawing.StringAlignment]::Center
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center
  $rect = New-Object System.Drawing.RectangleF $cardX, ($cardY + $cardW * 0.02), $cardW, $cardW
  $g.DrawString([string][char]0x20AC, $font, $brush, $rect, $format)
  $font.Dispose()
  $brush.Dispose()
  $format.Dispose()
}

function New-Icon([int]$size, [string]$file, [string]$mode) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.Color]::Transparent)

  $dark = [System.Drawing.ColorTranslator]::FromHtml("#070B0E")
  $teal = [System.Drawing.ColorTranslator]::FromHtml("#34E0B0")
  $deepTeal = [System.Drawing.ColorTranslator]::FromHtml("#0E9F86")
  $white = [System.Drawing.Color]::White

  if ($mode -eq "full" -or $mode -eq "favicon") {
    $g.Clear($dark)
    $glow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(30, 45, 212, 167))
    $g.FillEllipse($glow, $size * 0.04, $size * 0.04, $size * 0.92, $size * 0.92)
    $glow.Dispose()
    $glow2 = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(24, 56, 189, 248))
    $g.FillEllipse($glow2, $size * 0.3, $size * 0.34, $size * 0.62, $size * 0.62)
    $glow2.Dispose()
  }

  $m = if ($mode -eq "notification") { 0 } else { $size * 0.22 }
  $w = $size - (2 * $m)
  $path = New-RoundedPath $m $m $w $w ($size * 0.19)

  if ($mode -eq "monochrome") {
    $pen = New-Object System.Drawing.Pen $white, ($size * 0.05)
    $g.DrawPath($pen, $path)
    $pen.Dispose()
    Draw-Glyph $g $size $m $m $w $white
  } elseif ($mode -eq "notification") {
    $font = Get-Font ($size * 0.74)
    $brush = New-Object System.Drawing.SolidBrush $white
    $format = New-Object System.Drawing.StringFormat
    $format.Alignment = [System.Drawing.StringAlignment]::Center
    $format.LineAlignment = [System.Drawing.StringAlignment]::Center
    $rect = New-Object System.Drawing.RectangleF 0, ($size * 0.02), $size, $size
    $g.DrawString([string][char]0x20AC, $font, $brush, $rect, $format)
    $font.Dispose(); $brush.Dispose(); $format.Dispose()
  } else {
    $rect = New-Object System.Drawing.RectangleF $m, $m, $w, $w
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $teal, $deepTeal, 45)
    $g.FillPath($brush, $path)
    $brush.Dispose()
    Draw-Glyph $g $size $m $m $w $white
  }

  $path.Dispose()
  $g.Dispose()
  $target = Join-Path $outDir $file
  $bmp.Save($target, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Host "Generado $file ($size x $size)"
}

New-Icon 1024 "icon.png" "full"
New-Icon 1024 "android-icon-foreground.png" "foreground"
New-Icon 1024 "android-icon-monochrome.png" "monochrome"
New-Icon 512 "splash-icon.png" "foreground"
New-Icon 196 "favicon.png" "favicon"
New-Icon 96 "notification-icon.png" "notification"

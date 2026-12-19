param(
    [int]$Port = 18230,
    [string]$RootDir = ""
)

if (-not $RootDir) {
    $RootDir = Join-Path $PSScriptRoot "app"
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".png"  = "image/png"
    ".gif"  = "image/gif"
    ".mp3"  = "audio/mpeg"
    ".py"   = "text/plain; charset=utf-8"
    ".txt"  = "text/plain; charset=utf-8"
    ".cur"  = "image/x-icon"
    ".ico"  = "image/x-icon"
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$Port/")

try {
    $listener.Start()
} catch {
    Write-Host "Port $Port is already in use."
    exit 0
}

Write-Host "K230Blockly Studio v3.1.1 listening on http://127.0.0.1:$Port/ (Root: $RootDir)"

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $reqPath = $context.Request.Url.AbsolutePath

        if ($reqPath -eq "/__shutdown") {
            $ok = [System.Text.Encoding]::UTF8.GetBytes("bye")
            $context.Response.StatusCode = 200
            $context.Response.OutputStream.Write($ok, 0, $ok.Length)
            $context.Response.OutputStream.Close()
            break
        }

        if ($reqPath -eq "/") { $reqPath = "/index.html" }
        $relPath = $reqPath.TrimStart("/").Replace("/", "\")
        $fullPath = Join-Path $RootDir $relPath

        $context.Response.Headers.Add("Cache-Control", "no-store, no-cache, must-revalidate")
        $context.Response.Headers.Add("Pragma", "no-cache")

        if (Test-Path $fullPath -PathType Leaf) {
            $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
            $context.Response.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
            $bytes = [System.IO.File]::ReadAllBytes($fullPath)
            $context.Response.ContentLength64 = $bytes.Length
            $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $context.Response.StatusCode = 404
            $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $context.Response.OutputStream.Write($msg, 0, $msg.Length)
        }
        $context.Response.OutputStream.Close()
    }
} finally {
    $listener.Stop()
}

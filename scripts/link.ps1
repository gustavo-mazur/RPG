# Mostra o link público atual da ficha.
Set-Location (Join-Path $PSScriptRoot '..')
try {
  $resposta = docker compose exec -T ngrok wget -qO- http://127.0.0.1:4040/api/tunnels 2>$null | ConvertFrom-Json
  $link = $resposta.tunnels.public_url | Select-Object -First 1
} catch { $link = $null }
if ($link) { Write-Output $link; exit 0 }
Write-Output 'Sem link agora. Veja se a ficha está ligada (docker compose ps) e o motivo em: docker compose logs --tail 20 ngrok'
exit 1

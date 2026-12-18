# Ficha digital · Operação no seu PC (Windows)

[Plano](plano.md) · [Arquitetura](arquitetura.md)

Este guia explica, sem pressa, como ligar a ficha no seu computador, deixá-la acessível aos jogadores por um túnel e guardar cópias de segurança. Os comandos são digitados no **PowerShell**, dentro da pasta do projeto (`Documents\RPG`).

Para abrir o PowerShell na pasta certa: abra a pasta no Explorador de Arquivos, clique na barra de endereço, digite `powershell` e aperte Enter.

## O que você precisa ter instalado

- **Docker Desktop**, aberto e funcionando (o ícone da baleia não pode estar com aviso de erro).
- **cloudflared** ou **ngrok**, um dos dois, para abrir o túnel. Confira com `cloudflared --version` ou `ngrok version`.

## Configurar o arquivo `.env`

O `.env` guarda as configurações que não devem ir para o Git. Ele fica na pasta do projeto.

1. Se ele ainda não existe, copie o modelo: `Copy-Item .env.example .env`
2. Abra o `.env` no Bloco de Notas: `notepad .env`
3. Preencha os campos:

| Campo | Para que serve |
| --- | --- |
| `PUBLIC_URL` | O endereço do túnel, por exemplo `https://mesa.exemplo.com`. Sem barra no final. Usado nos links do e-mail de recuperação e para aceitar o endereço público. Se você não configurou o envio de e-mail, pode deixar vazio: a ficha aceita o endereço do túnel sozinha, e não é preciso trocar nada quando ele mudar. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Dados do serviço que envia o e-mail de recuperação de senha (o provedor de e-mail informa esses valores). Se ficarem vazios, a ficha funciona normalmente, mas ninguém recebe e-mail de recuperação. |

Depois de salvar o `.env`, aplique a mudança com `docker compose up -d`. Isso só recria o que mudou.

## Subir

```powershell
docker compose up -d --build
```

O primeiro uso demora, porque o Docker baixa e monta tudo. Depois disso é rápido. Para conferir:

```powershell
docker compose ps
```

O serviço `api` deve aparecer como `healthy`. Abra `http://127.0.0.1:3000` no navegador do PC.

Os dados das fichas ficam no volume do Docker chamado `convergencia_fichas`. Reiniciar ou desligar o PC não apaga nada.

## Parar

```powershell
docker compose stop
```

Isso desliga a ficha e mantém os dados. Para ligar de novo, use `docker compose up -d`.

> [!CAUTION]
> Não use `docker compose down -v`, nem `docker volume rm convergencia_fichas`. Esses comandos **apagam todas as fichas**. O comando `docker compose down` sem `-v` é seguro.

## Abrir o túnel

O túnel dá um endereço `https` na internet que leva até a porta 3000 do seu PC. Ele só funciona enquanto a janela do túnel estiver aberta. A ficha tem de estar ligada antes.

### Com cloudflared

```powershell
cloudflared tunnel --url http://127.0.0.1:3000
```

O programa mostra um endereço parecido com `https://nome-aleatorio.trycloudflare.com`. Esse é o endereço para passar aos jogadores. Nesta forma rápida o endereço **muda toda vez** que você abre o túnel.

### Com ngrok

```powershell
ngrok http 127.0.0.1:3000
```

Procure a linha `Forwarding` com o endereço `https://...`. Em contas gratuitas, o ngrok oferece um domínio fixo no painel do site deles. Com ele, use `ngrok http 127.0.0.1:3000 --url=SEU-DOMINIO`.

Feche a janela do túnel (ou aperte `Ctrl+C`) quando terminar a sessão.

## O que acontece com o `PUBLIC_URL` quando o endereço muda

Quando preenchido, o `PUBLIC_URL` precisa ser igual ao endereço que os jogadores usam. Ele é usado em dois lugares:

- **Links de recuperação de senha:** o e-mail leva o jogador ao endereço escrito em `PUBLIC_URL`. Se o túnel mudou e o `PUBLIC_URL` ficou antigo, o link do e-mail abre uma página que não existe mais.
- **Proteção contra outros sites:** a ficha só aceita salvar alterações vindas do endereço público configurado (ou do endereço do próprio PC, `127.0.0.1`).

Por isso, se você preencheu o `PUBLIC_URL`, **cada vez que o endereço do túnel mudar**:

1. Abra o `.env` e troque `PUBLIC_URL` pelo endereço novo.
2. Rode `docker compose up -d`.
3. Passe o endereço novo aos jogadores.

Nada disso afeta as fichas guardadas. Cada jogador precisa entrar de novo ao mudar de endereço, porque o navegador guarda o login por endereço. Links de leitura enviados ao mestre com o endereço antigo também deixam de abrir e devem ser reenviados com o endereço novo.

Para evitar essa troca constante, use um endereço fixo: um domínio gratuito do ngrok ou um túnel nomeado do Cloudflare (exige um domínio seu). Com endereço fixo, o `PUBLIC_URL` é configurado uma vez só.

> [!NOTE]
> Usar a ficha no próprio PC por `http://127.0.0.1:3000` continua funcionando mesmo com o túnel aberto e com `PUBLIC_URL` preenchido.

## Cópia de segurança

As cópias são arquivos `.sqlite` feitos com a ferramenta de backup do próprio SQLite, que gera um arquivo consistente mesmo com a ficha em uso. **Não copie o arquivo do volume à mão**: o resultado pode estar quebrado.

Escolha uma pasta fora do projeto para guardar as cópias, por exemplo `..\backups-convergencia`.

### Fazer a cópia

```powershell
New-Item -ItemType Directory -Force ..\backups-convergencia | Out-Null
$arquivo = "fichas-" + (Get-Date -Format "yyyy-MM-dd-HHmm") + ".sqlite"
docker compose run --rm --no-deps -v "${PWD}\..\backups-convergencia:/backups" api node /app/scripts/backup.mjs /data/fichas.sqlite /backups/$arquivo
```

Ao final aparece `Backup concluído`. O script recusa criar a cópia se o arquivo já existir.

Guarde também uma cópia em outro lugar (pendrive ou nuvem pessoal). Uma cópia no mesmo computador não protege contra perda do PC.

### Restaurar

A restauração nunca sobrescreve o banco atual sem você pedir.

1. Pare a ficha: `docker compose stop`
2. Restaure, informando o arquivo escolhido:

```powershell
docker compose run --rm --no-deps -v "${PWD}\..\backups-convergencia:/backups" api node /app/scripts/restore.mjs /backups/NOME-DA-COPIA.sqlite /data/fichas.sqlite --substituir
```

   O banco atual é guardado ao lado como `fichas.sqlite.antes-da-restauracao`, para você poder voltar atrás.
3. Ligue de novo: `docker compose up -d`

Sem `--substituir`, o script avisa que o banco já existe e não muda nada.

## Se algo der errado

| Sintoma | O que fazer |
| --- | --- |
| `docker compose` diz que não consegue conectar | Abra o Docker Desktop e espere ele terminar de iniciar. |
| A página `127.0.0.1:3000` não abre | Rode `docker compose ps`. Se algo estiver parado, use `docker compose up -d`. Veja os motivos com `docker compose logs --tail 50`. |
| Jogadores recebem "Origem da solicitação inválida" | O `PUBLIC_URL` não bate com o endereço do túnel. Corrija e rode `docker compose up -d`. |
| O e-mail de recuperação não chega | Confira os campos `SMTP_*` e o `PUBLIC_URL`. Veja `docker compose logs api`. A resposta da tela é sempre a mesma, exista a conta ou não. |

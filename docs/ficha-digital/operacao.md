# Ficha digital · Operação no seu PC (Windows)

[Plano](plano.md) · [Arquitetura](arquitetura.md)

Este guia explica, sem pressa, como ligar a ficha no seu computador, deixá-la acessível aos jogadores por um link e guardar cópias de segurança. Os comandos são digitados no **PowerShell**, dentro da pasta do projeto (`Documents\RPG`).

Para abrir o PowerShell na pasta certa: abra a pasta no Explorador de Arquivos, clique na barra de endereço, digite `powershell` e aperte Enter.

## O que você precisa ter instalado

- **Docker Desktop**, aberto e funcionando (o ícone da baleia não pode estar com aviso de erro).
- Uma conta no **ngrok** (a gratuita serve), para o link público. O ngrok roda dentro do Docker; não precisa instalar nada no Windows.

## Configurar o arquivo `.env`

O `.env` guarda as configurações que não devem ir para o Git. Ele fica na pasta do projeto.

1. Se ele ainda não existe, copie o modelo: `Copy-Item .env.example .env`
2. Abra o `.env` no Bloco de Notas: `notepad .env`
3. Preencha os campos:

| Campo | Para que serve |
| --- | --- |
| `COMPOSE_PROFILES` | Escreva `link` para o link público subir junto com a ficha. Sem essa linha, a ficha sobe só no seu PC. |
| `NGROK_AUTHTOKEN` | A senha da sua conta do ngrok para programas (painel do ngrok, em "Your Authtoken"). Não mostre a ninguém e não cole em conversas. |
| `NGROK_URL` | Seu endereço fixo, por exemplo `https://seu-dominio.ngrok-free.dev`. |
| `PUBLIC_URL` | O endereço público da ficha: só ele e o próprio PC conseguem salvar. Também entra nos links do e-mail de recuperação de senha. Sem barra no final. Use o mesmo valor de `NGROK_URL`, ou deixe vazio: a ficha aceita o endereço do link sozinha. Veja o aviso mais abaixo. |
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

## O link público (ngrok)

Com as três linhas do ngrok preenchidas no `.env`, um único comando liga a ficha **e** o link:

```powershell
docker compose up -d
```

Para ver o link:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\link.ps1
```

O endereço é sempre o mesmo, mesmo depois de reiniciar o PC. O link só funciona com o PC ligado, sem suspender, e com o Docker Desktop aberto.

- **Parar tudo:** `docker compose stop`.
- **Fechar só o link** e continuar usando a ficha no PC: `docker compose stop ngrok`. Para abrir de novo: `docker compose up -d`.
- **Não quer mais o link:** rode `docker compose stop ngrok` e apague a linha `COMPOSE_PROFILES=link` do `.env`.
- **Depois de ligar o PC:** se o Docker Desktop não abrir sozinho, abra-o. A ficha e o link voltam sem nenhum comando, a não ser que você os tenha parado com `docker compose stop`; nesse caso use `docker compose up -d`.

Quem tem o link chega à tela de entrada da ficha, e qualquer pessoa pode criar uma conta. Passe o link só aos jogadores.

### Descobrir o endereço fixo da conta

Só na primeira vez: deixe `NGROK_URL=` vazio, rode `docker compose up -d`, veja o link com o script acima, copie-o para `NGROK_URL` e rode `docker compose up -d` outra vez.

### O que o jogador vê na primeira visita

Na conta gratuita, o ngrok mostra antes da ficha uma página de aviso em inglês ("You are about to visit..."). O jogador toca em **Visit Site** e a ficha abre. O aviso volta depois de 7 dias, em outro aparelho ou navegador, ou se os dados do navegador forem apagados. Só um plano pago do ngrok tira essa página. Links de leitura (`/#ler=...`) continuam funcionando: depois do **Visit Site** a ficha do link abre. No app instalado o aviso pode reaparecer, e o jogador só precisa tocar em **Visit Site** de novo. A página de aviso também mostra o IP público da internet do seu PC.

### Limites da conta gratuita

Por mês: 1 GB de dados enviados e 20 mil requisições; por minuto, 4 mil requisições. Um domínio fixo, sem tempo máximo de sessão. Fonte: [limites do plano gratuito](https://ngrok.com/docs/pricing-limits/free-plan-limits), consultada em 21/12/2026. A leitura atualiza a cada 30 segundos e só com a aba visível. Pelo link, são cerca de 120 requisições por hora para cada ficha aberta. Na campanha, o painel do mestre usa cerca de 120 por hora para a campanha inteira. Uma ficha aberta pelo mestre no lugar do painel consulta no mesmo ritmo, mais 120 por hora enquanto estiver aberta, e o painel para de consultar. Com o painel e uma ficha em duas janelas visíveis, os dois somam 240 por hora. O jogador na tela da campanha não consulta sozinho. As imagens também contam no 1 GB, mas o navegador as guarda por um dia. Acompanhe o uso no painel do ngrok. Se o limite acabar, o link para até o mês virar; a ficha no PC continua.

## O que acontece com o `PUBLIC_URL`

Com `PUBLIC_URL` vazio, a ficha aceita alterações vindas do próprio endereço em que foi aberta (o link do ngrok ou `127.0.0.1`).

Se você preencher o `PUBLIC_URL`, a ficha passa a aceitar alterações **somente** desse endereço e do próprio PC. Quem abrir por outro endereço vê a página, mas não consegue entrar nem salvar. O e-mail de recuperação de senha precisa dele: use então o mesmo valor de `NGROK_URL` e passe a todos apenas esse link. Depois rode `docker compose up -d`.

Cada jogador precisa entrar de novo ao mudar de endereço, porque o navegador guarda o login por endereço. Links de leitura enviados ao mestre com um endereço antigo também deixam de abrir.

## Cópia de segurança

A cópia leva o banco inteiro: fichas, Perfis com as imagens, anotações e campanhas. Antes de atualizar para uma versão que cria tabelas, como a de Perfil e campanha, faça uma cópia: a API cria as tabelas sozinha ao subir, sem alterar as fichas existentes.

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
| Jogadores recebem "Origem da solicitação inválida" | O `PUBLIC_URL` não bate com o endereço usado. Esvazie-o (ou corrija) e rode `docker compose up -d`. |
| O link não abre ou o script diz "Sem link agora" | Rode `docker compose logs --tail 20 ngrok`. O motivo aparece ali (token errado, limite do plano ou domínio já em uso por outro programa ngrok aberto). |
| O e-mail de recuperação não chega | Confira os campos `SMTP_*` e o `PUBLIC_URL`. Veja `docker compose logs api`. A resposta da tela é sempre a mesma, exista a conta ou não. |

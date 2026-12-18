# Manutenção do livro e dos índices

A base segue o formato de coleção temática do [ICM Architect](https://github.com/RinDig/icm-architect). O [guia de entrada](AGENTS.md) direciona a consulta. Cada nota contém a transcrição de um assunto. O livro integral é uma compilação para leitura contínua.

## Inputs

- Para editar uma regra, abra apenas a nota indicada em [regras/_index.md](regras/_index.md).
- Para conferir o texto, consulte a página em `Efeitos_20261218_002329_0000.pdf`. A ficha em branco é um material de apoio.
- Para desmembrar um assunto, use `_templates/regra.md` e mantenha o [formato das notas](regras/CONTEXT.md).

## Process

1. Corrija a transcrição no arquivo temático. Registre ambiguidades em [notas de leitura](notas-de-leitura.md). Preserve os PDFs originais.
2. Na raiz, execute `python -I _tools/livro.py --gerar` com Python 3.10 ou superior. Com uv, use `uv run --no-project python -I _tools/livro.py --gerar`.
3. Confira as mudanças no trecho correspondente do livro e no índice. As tabelas de assuntos de cada guia local também são geradas.

## Outputs

- [Livro completo](livro-completo.md) na ordem das páginas do PDF.
- [Índice temático](regras/_index.md) e tabelas dos guias de seção.
- [Resultado da verificação](check.md).

## Check

Execute `python -I _tools/livro.py` para conferir a ordem, as páginas, a sincronização e os links. O resultado esperado é `pass`. A fidelidade de uma alteração de texto exige comparação com o PDF.

O verificador [links.py](_tools/links.py) vem do [ICM Architect](https://github.com/RinDig/icm-architect/tree/8bc2f5610d3843b3ffa31a142effe6b6337fef3c), sob [licença MIT](_tools/LICENSE-icm-architect).

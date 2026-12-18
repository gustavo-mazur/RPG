# PWA instalável com recuperação de gravações pendentes

O primeiro playtest terá uma aplicação web instalável na tela inicial, com ícone próprio e abertura independente. A operação normal continua online, conforme o [ADR 0001](0001-ficha-online.md).

Se a conexão falhar durante a edição, preservar no aparelho as mudanças ainda sem confirmação e tentar reenviá-las ao reconectar, verificando se a ficha mudou no servidor. Isso permite recuperar o trabalho em andamento sem assumir suporte a uma sessão inteira desconectada.

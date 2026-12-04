# Validação técnica

## Verificado
- `node --check` em `server.js`, `db.js` e `public/script.js`: aprovado.
- Execução real do servidor com banco novo, usando um adaptador temporário sobre o `node:sqlite` do Node 22 no lugar do pacote `sqlite3` (não instalável no ambiente de teste, sem rede):
  - Carga inicial: 14 itens (8 serviços e 6 produtos) e 2 clientes.
  - Comanda com 1 serviço + 2 produtos e desconto de R$ 5: total R$ 124,80 correto.
  - Estoque do produto baixou de 25 para 23, o serviço não foi alterado.
  - Pedido acima do estoque recusado com mensagem clara.
  - Histórico retorna cliente e lista de itens.
  - Item com tipo inválido recusado; serviço sempre salvo com estoque 0.
  - `/` e `/script.js` servidos com status 200.

## Não verificado
- A interface não foi aberta em navegador: o JavaScript passou só pela checagem de sintaxe.
- Não foi testado com o pacote `sqlite3` real nem com o `banco.db` antigo (migração).

## Teste manual recomendado
1. Apague o `banco.db` antigo, rode `npm install` e `npm start`.
2. Feche uma comanda com um serviço e um produto e confira o histórico e o estoque.
3. Cadastre, edite e exclua um cliente e um item (com foto).
4. Reinicie o servidor e confirme que tudo continua salvo.

# Barbearia Navalha Real

Sistema de atendimento da barbearia: catálogo de serviços e produtos, clientes, comandas e histórico, com banco SQLite.

## Estrutura

- `server.js` - servidor HTTP e API REST.
- `db.js` - conexão, criação, migração e carga inicial do banco.
- `banco.db` - criado automaticamente na primeira execução.
- `sql/schema.sql` - estrutura das tabelas.
- `sql/seed.sql` - serviços, produtos e clientes de exemplo.
- `public/index.html`, `public/script.js`, `public/style.css` - telas.

## Como executar

Requer Node.js. Na pasta do projeto:

```bash
npm install
npm start
```

Acesse http://localhost:3000.

**Importante:** se você tem o `banco.db` antigo da LAC Esportes, apague-o antes de iniciar. Ele guarda produtos esportivos. Num banco novo, o sistema carrega os dados de exemplo da barbearia sozinho.

## Telas

- **Atendimento** - vitrine de serviços e produtos (com filtro), comanda com quantidade e desconto por item, escolha do cliente e fechamento.
- **Serviços e produtos** - cadastrar, listar, editar e excluir, com foto opcional (reduzida no navegador e salva no SQLite).
- **Clientes** - cadastrar, listar, editar e excluir.
- **Histórico** - atendimentos fechados, com cliente, itens e total.

## Regras da comanda

- Cada item do catálogo é um **serviço** (corte, barba…) ou um **produto** (pomada, óleo…).
- Só produtos têm estoque: serviços nunca bloqueiam a venda nem baixam estoque.
- Ao fechar a comanda, o atendimento é gravado em `movimento`, cada item em `item_movimento` e o estoque dos produtos é reduzido, tudo em uma transação.

## Mapeamento do projeto anterior

As tabelas continuam com os mesmos nomes para manter compatibilidade: `produtos` agora guarda serviços e produtos (coluna nova `produto_tipo`: `servico` ou `produto`) e `movimento` representa um atendimento/comanda. `db.js` migra bancos antigos adicionando as colunas que faltam.

## API

- `GET | POST /api/clientes` e `PUT | DELETE /api/clientes/:id`
- `GET | POST /api/produtos` e `PUT | DELETE /api/produtos/:id` (corpo inclui `produto_tipo`)
- `GET /api/movimentos` (traz `cliente_nome` e `itens`)
- `POST /api/movimentos` - `{ "cliente_id": 1, "items": [{ "produto_id": 1, "quantidade": 1, "desconto": 0 }] }`


## Agendamento pelo WhatsApp

A tela **Agendamento** prepara uma mensagem com nome, contato, serviço, data e horário desejado. Para ativar o envio, abra `public/script.js` e informe o WhatsApp da barbearia na constante `WHATSAPP_BARBEARIA`, no formato internacional com apenas números (código do país + DDD + número). Exemplo de formato: `5541999999999`.

O pedido é enviado como mensagem para confirmação; o horário não é reservado automaticamente. A confirmação depende da resposta da barbearia.

## Imagens

As imagens fornecidas no projeto foram copiadas para `public/assets` e são usadas no destaque da página e no conteúdo de agendamento.

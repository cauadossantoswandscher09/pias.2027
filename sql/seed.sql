INSERT INTO clientes (cliente_cpf, cliente_telefone, cliente_nome, cliente_bairro, cliente_cidade, cliente_uf, cliente_logradouro, cliente_numero_residencia, cliente_cep, cliente_email) VALUES
('123.456.789-09', '(41) 99999-0001', 'João Pereira', 'Batel', 'Curitiba', 'PR', 'Rua Comendador Araújo', '120', '80420-000', 'joao.pereira@exemplo.com'),
('987.654.321-00', '(41) 99999-0002', 'Marcos Andrade', 'Água Verde', 'Curitiba', 'PR', 'Avenida Água Verde', '845', '80240-000', 'marcos.andrade@exemplo.com');

INSERT INTO produtos (produto_tipo, produto_nome, produto_categoria, produto_preco, produto_estoque, produto_descricao) VALUES
('servico', 'Corte masculino', 'Cabelo', 50.00, 0, 'Corte na tesoura ou máquina, com lavagem e finalização.'),
('servico', 'Corte degradê', 'Cabelo', 55.00, 0, 'Degradê navalhado com acabamento no pescoço e orelhas.'),
('servico', 'Barba completa', 'Barba', 40.00, 0, 'Toalha quente, óleo pré-barba, navalha e balm pós-barba.'),
('servico', 'Combo corte + barba', 'Combo', 85.00, 0, 'Corte masculino e barba completa no mesmo horário.'),
('servico', 'Pezinho e acabamento', 'Cabelo', 20.00, 0, 'Retoque de contornos entre um corte e outro.'),
('servico', 'Sobrancelha na navalha', 'Acabamento', 15.00, 0, 'Limpeza e alinhamento da sobrancelha.'),
('servico', 'Pigmentação de barba', 'Barba', 45.00, 0, 'Preenche falhas e uniformiza a cor da barba.'),
('servico', 'Hidratação capilar', 'Cabelo', 35.00, 0, 'Tratamento com máscara e vapor para cabelos ressecados.'),
('produto', 'Pomada modeladora matte', 'Finalizadores', 39.90, 25, 'Fixação forte e efeito seco, pote de 120 g.'),
('produto', 'Cera capilar brilho médio', 'Finalizadores', 34.90, 18, 'Fixação média e brilho natural, pote de 100 g.'),
('produto', 'Óleo para barba', 'Barba', 44.90, 15, 'Hidrata e amacia os fios, frasco de 30 ml.'),
('produto', 'Balm pós-barba', 'Barba', 36.00, 20, 'Acalma a pele depois da navalha, bisnaga de 80 g.'),
('produto', 'Shampoo para barba', 'Barba', 32.00, 12, 'Limpeza suave para barba e bigode, frasco de 200 ml.'),
('produto', 'Pente de madeira', 'Acessórios', 18.00, 30, 'Pente de madeira para barba, antiestático.')

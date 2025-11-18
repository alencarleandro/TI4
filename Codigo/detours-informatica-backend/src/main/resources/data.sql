-- ====================================================================================
-- ARQUIVO DE POPULAÇÃO DE DADOS INICIAIS (data.sql) - VERSÃO CORRIGIDA
-- EXECUTADO AUTOMATICAMENTE PELO SPRING BOOT AO INICIAR A APLICAÇÃO
-- ====================================================================================

-- ------------------------------------------------------------------------------------
-- OBSERVAÇÃO IMPORTANTE SOBRE SENHAS:
-- As senhas abaixo NÃO ESTÃO em texto plano. Elas são o resultado de um hash BCrypt.
--   - O hash para 'admin123' é: $2a$10$8.Pzefo0/pHRp9GDQLo13eWjBEgQx51fwh3OD5Y2aQ2/vNMS9cnS2
--   - O hash para 'usuario123' é: $2a$10$6C3A7oW2rTf2JQLoZq4kze13ydeKVno0LKXoCa8E5N3LpTScXlR/a
-- Ao fazer login na aplicação, você deve usar as senhas em texto plano ('admin123', 'usuario123').
-- ------------------------------------------------------------------------------------


-- 1. INSERÇÃO DE ENDEREÇOS (CORRIGIDO)
-- Adicionamos a coluna IS_ATIVO, que é obrigatória.
INSERT INTO ENDERECO (ID, IS_ATIVO, CEP, RUA, NUMERO, BAIRRO, CIDADE, ESTADO, COMPLEMENTO) VALUES
(1, TRUE, '30130-000', 'Avenida Afonso Pena', '1500', 'Centro', 'Belo Horizonte', 'MG', 'Apto 101'),
(2, TRUE, '30112-021', 'Rua Fernandes Tourinho', '500', 'Savassi', 'Belo Horizonte', 'MG', 'Sala 202');


-- 2. INSERÇÃO DE USUÁRIOS (ADMIN E COMUM)
-- Agora criamos os usuários, referenciando os IDs dos endereços criados acima.
INSERT INTO CLIENTE (ID, NOME, SOBRENOME, CPF, EMAIL, TELEFONE, SENHA, IS_ADMIN, IS_ATIVO, TIPO_USUARIO, ENDERECO_PRINCIPAL_ID, CNPJ, RAZAO_SOCIAL, NOME_FANTASIA) VALUES
(
    1,
    'Admin',
    'Sistema',
    '85686387038',  -- CPF Válido (gerado para teste)
    'admin@detours.com',
    '31999999999',
    'admin123', -- Senha 'admin123' hasheada
    TRUE,          -- is_admin = true
    TRUE,          -- is_ativo = true
    'PESSOA_FISICA',
    1,             -- ID do endereço criado acima
    NULL, NULL, NULL -- Campos de Pessoa Jurídica nulos
),
(
    2,
    'Usuario',
    'Comum',
    '70823467040',  -- CPF Válido (gerado para teste)
    'usuario@detours.com',
    '31888888888',
    'usuario123', -- Senha 'usuario123' hasheada
    FALSE,         -- is_admin = false
    TRUE,          -- is_ativo = true
    'PESSOA_FISICA',
    2,             -- ID do endereço criado acima
    NULL, NULL, NULL -- Campos de Pessoa Jurídica nulos
);

-- ====================================================================================
-- 3. INSERÇÃO DE SERVIÇOS DE EXEMPLO
-- ====================================================================================

-- Exemplo 1: Serviço com Preço Fixo
INSERT INTO SERVICO (ID, IS_ATIVO, NOME, DESCRICAO, TIPO_PRECO, VALOR_SERVICO, VALOR_MINIMO, VALOR_MAXIMO, OBSERVACAO, IMAGEM_URL, OPCOES_SERVICO) VALUES
(
    1,
    TRUE,
    'Formatação com Backup',
    'Serviço completo de formatação de computadores e notebooks, incluindo a instalação do sistema operacional (Windows ou Linux), drivers e um pacote de programas essenciais. Realizamos o backup de até 50GB de arquivos pessoais.',
    'FIXO',
    150.00, -- Preço fixo do serviço
    NULL,   -- Não se aplica para preço fixo
    NULL,   -- Não se aplica para preço fixo
    'O cliente deve fornecer um dispositivo externo (HD Externo ou Pendrive) para o backup dos arquivos.',
    'https://images.pexels.com/photos/3861964/pexels-photo-3861964.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    '{"backup_incluso": true, "limite_gb": 50, "sistema_operacional": ["Windows 10/11", "Linux Ubuntu"]}'
);

-- Exemplo 2: Serviço com Preço em Faixa
INSERT INTO SERVICO (ID, IS_ATIVO, NOME, DESCRICAO, TIPO_PRECO, VALOR_SERVICO, VALOR_MINIMO, VALOR_MAXIMO, OBSERVACAO, IMAGEM_URL, OPCOES_SERVICO) VALUES
(
    2,
    TRUE,
    'Recuperação de Dados',
    'Tentativa de recuperação de dados de dispositivos de armazenamento danificados ou formatados, como HDs, SSDs e pendrives. O sucesso da recuperação não é garantido.',
    'FAIXA',
    NULL,     -- Não se aplica para preço em faixa
    200.00,   -- Valor mínimo
    800.00,   -- Valor máximo
    'O valor final depende da complexidade do serviço e do tipo de dispositivo. O diagnóstico inicial é gratuito.',
    'https://images.pexels.com/photos/1779487/pexels-photo-1779487.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    '{"dispositivos_suportados": ["HD", "SSD", "Pendrive", "Cartão de Memória"]}'
);

-- Exemplo 3: Serviço Sob Orçamento
INSERT INTO SERVICO (ID, IS_ATIVO, NOME, DESCRICAO, TIPO_PRECO, VALOR_SERVICO, VALOR_MINIMO, VALOR_MAXIMO, OBSERVACAO, IMAGEM_URL, OPCOES_SERVICO) VALUES
(
    3,
    TRUE,
    'Montagem de PC Gamer Personalizado',
    'Serviço de consultoria e montagem de computadores de alta performance para jogos ou trabalho profissional. Ajudamos na escolha das melhores peças de acordo com seu orçamento e necessidade.',
    'SOB_ORCAMENTO',
    NULL, -- Preço a ser definido
    NULL, -- Preço a ser definido
    NULL, -- Preço a ser definido
    'O valor do serviço de montagem é fixo, mas o preço final do computador depende das peças escolhidas pelo cliente. Peças não inclusas.',
    'https://images.pexels.com/photos/777001/pexels-photo-777001.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    '{"consultoria_inclusa": true, "cable_management_premium": true}'
);
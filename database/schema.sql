-- Estrutura do banco de dados do elePHPolio

CREATE TABLE IF NOT EXISTS livros (
    id             SERIAL PRIMARY KEY,
    titulo         VARCHAR(255) NOT NULL,
    autor          VARCHAR(255),
    ano_publicacao INTEGER,
    status         VARCHAR(10)  NOT NULL DEFAULT 'nao_lido'
                   CHECK (status IN ('nao_lido', 'lendo', 'lido')),
    nota           SMALLINT CHECK (nota BETWEEN 0 AND 5),
    avaliacao      TEXT,
    criado_em      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resenhas (
    id        SERIAL PRIMARY KEY,
    livro_id  INTEGER      NOT NULL REFERENCES livros (id) ON DELETE CASCADE,
    texto     VARCHAR(120) NOT NULL,
    criado_em TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_resenhas_livro ON resenhas (livro_id);

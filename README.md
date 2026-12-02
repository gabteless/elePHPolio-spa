# elePHPolio SPA

Versão experimental do elePHPolio: React + Tailwind no frontend, PHP como API JSON e PostgreSQL.

## Rodando

```bash
# 1. API PHP + Postgres (porta 8091 / 5441)
docker compose up -d --build

# 2. Frontend React (porta 5173)
cd web
npm install
npm run dev
```

Acesse http://localhost:5173 — o Vite repassa as chamadas `/api` para a API PHP.

## Rotas da API

| Método | Rota | Ação |
|---|---|---|
| GET | `/api/livros` | Lista livros |
| POST | `/api/livros` | Cadastra livro |
| GET | `/api/livros/{id}` | Detalhe com resenhas |
| PUT | `/api/livros/{id}` | Atualiza livro |
| DELETE | `/api/livros/{id}` | Exclui livro |
| PATCH | `/api/livros/{id}/status` | Altera situação |
| PUT | `/api/livros/{id}/avaliacao` | Salva nota e avaliação (só "Lido") |
| POST | `/api/livros/{id}/resenhas` | Cria resenha (só "Lendo") |
| DELETE | `/api/livros/{id}/resenhas/{rid}` | Apaga resenha (só "Lendo") |
| GET | `/api/relatorio` | Totais por situação e média das notas |

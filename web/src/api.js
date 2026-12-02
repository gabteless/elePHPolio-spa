async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) throw new Error(data.erro || 'Erro inesperado.')
  return data
}

export const api = {
  listar: () => request('/livros'),
  buscar: (id) => request(`/livros/${id}`),
  criar: (livro) => request('/livros', { method: 'POST', body: livro }),
  atualizar: (id, livro) => request(`/livros/${id}`, { method: 'PUT', body: livro }),
  excluir: (id) => request(`/livros/${id}`, { method: 'DELETE' }),
  alterarStatus: (id, status) => request(`/livros/${id}/status`, { method: 'PATCH', body: { status } }),
  avaliar: (id, nota, avaliacao) => request(`/livros/${id}/avaliacao`, { method: 'PUT', body: { nota, avaliacao } }),
  criarResenha: (id, texto) => request(`/livros/${id}/resenhas`, { method: 'POST', body: { texto } }),
  excluirResenha: (id, resenhaId) => request(`/livros/${id}/resenhas/${resenhaId}`, { method: 'DELETE' }),
  relatorio: () => request('/relatorio'),
}

import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import Capa from '../components/Capa'
import Estrelas from '../components/Estrelas'
import FormLivro from '../components/FormLivro'
import { useToast } from '../components/Toast'
import { LIMITE_RESENHA, STATUS, formatarData } from '../status'

function Card({ titulo, extra, children }) {
  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <header className="flex items-center justify-between bg-blue-700 px-5 py-3 font-semibold text-white">
        {titulo}
        {extra}
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}

export default function Livro() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [livro, setLivro] = useState(null)
  const [editando, setEditando] = useState(false)
  const [resenha, setResenha] = useState('')
  const [nota, setNota] = useState(0)
  const [avaliacao, setAvaliacao] = useState('')

  useEffect(() => {
    api
      .buscar(id)
      .then((dados) => {
        setLivro(dados)
        setNota(dados.nota ?? 0)
        setAvaliacao(dados.avaliacao ?? '')
      })
      .catch((e) => {
        toast(e.message, 'erro')
        navigate('/')
      })
  }, [id, navigate, toast])

  if (!livro) return <p className="text-slate-500">Carregando...</p>

  const atualizarLivro = (dados) => setLivro((atual) => ({ ...atual, ...dados }))

  async function executar(acao, mensagem) {
    try {
      const resultado = await acao()
      if (mensagem) toast(mensagem)
      return resultado
    } catch (e) {
      toast(e.message, 'erro')
      throw e
    }
  }

  async function salvarEdicao(dados) {
    atualizarLivro(await executar(() => api.atualizar(livro.id, dados), 'Livro atualizado.'))
    setEditando(false)
  }

  async function mudarStatus(status) {
    if (status === livro.status) return
    const msg = status === 'lido' ? 'Leitura concluída! Agora você pode avaliar.' : `Situação: ${STATUS[status].label}`
    atualizarLivro(await executar(() => api.alterarStatus(livro.id, status), msg))
  }

  async function excluir() {
    if (!confirm(`Excluir "${livro.titulo}"?`)) return
    await executar(() => api.excluir(livro.id), 'Livro excluído.')
    navigate('/')
  }

  async function publicarResenha(e) {
    e.preventDefault()
    const nova = await executar(() => api.criarResenha(livro.id, resenha), 'Resenha publicada.')
    atualizarLivro({ resenhas: [nova, ...livro.resenhas] })
    setResenha('')
  }

  async function apagarResenha(resenhaId) {
    await executar(() => api.excluirResenha(livro.id, resenhaId))
    atualizarLivro({ resenhas: livro.resenhas.filter((r) => r.id !== resenhaId) })
  }

  async function salvarAvaliacao(e) {
    e.preventDefault()
    atualizarLivro(await executar(() => api.avaliar(livro.id, nota, avaliacao), 'Avaliação salva.'))
  }

  const lendo = livro.status === 'lendo'
  const lido = livro.status === 'lido'
  const restantes = LIMITE_RESENHA - resenha.length

  return (
    <>
      <Link to="/" className="mb-6 inline-block text-sm font-medium text-blue-700 hover:underline">
        ← Voltar para a estante
      </Link>

      <div className="grid gap-8 md:grid-cols-[300px_1fr]">
        <div className="space-y-5">
          <div className="mx-auto max-w-64">
            <Capa livro={livro} grande />
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            {editando ? (
              <FormLivro inicial={livro} onSubmit={salvarEdicao} textoBotao="Salvar" onCancelar={() => setEditando(false)} />
            ) : (
              <>
                <h1 className="text-xl font-bold">{livro.titulo}</h1>
                <p className="mb-4 text-sm text-slate-500">
                  {livro.autor || 'Autor não informado'}
                  {livro.ano_publicacao && ` · ${livro.ano_publicacao}`}
                </p>

                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Situação</p>
                <div className="mb-4 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                  {Object.entries(STATUS).map(([valor, s]) => (
                    <button
                      key={valor}
                      onClick={() => mudarStatus(valor)}
                      className={`rounded-md py-1.5 text-xs font-semibold transition ${
                        livro.status === valor ? s.ativo : 'text-slate-500 hover:bg-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setEditando(true)}
                    className="flex-1 rounded-lg border border-slate-300 py-2 text-sm font-medium hover:bg-slate-50"
                  >
                    Editar
                  </button>
                  <button
                    onClick={excluir}
                    className="flex-1 rounded-lg border border-red-300 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Excluir
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {lido && (
            <Card titulo="Avaliação">
              <form onSubmit={salvarAvaliacao} className="space-y-4">
                <div className="flex items-center gap-3">
                  <Estrelas nota={nota} onChange={setNota} tamanho="text-3xl" />
                  <span className="text-sm text-slate-500">{nota}/5</span>
                </div>
                <textarea
                  value={avaliacao}
                  onChange={(e) => setAvaliacao(e.target.value)}
                  rows={5}
                  placeholder="O que você achou do livro?"
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                <button className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                  {livro.nota !== null ? 'Atualizar avaliação' : 'Salvar avaliação'}
                </button>
              </form>
            </Card>
          )}

          <Card
            titulo="Resenhas da leitura"
            extra={<span className="rounded-full bg-white/20 px-2.5 text-sm">{livro.resenhas.length}</span>}
          >
            {lendo ? (
              <form onSubmit={publicarResenha} className="mb-6">
                <textarea
                  value={resenha}
                  onChange={(e) => setResenha(e.target.value)}
                  maxLength={LIMITE_RESENHA}
                  rows={2}
                  required
                  placeholder="O que está achando da leitura até aqui?"
                  className="w-full resize-none rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                <div className="mt-2 flex items-center justify-between">
                  <span className={`text-xs font-medium ${restantes <= 10 ? 'text-red-500' : 'text-slate-400'}`}>
                    {resenha.length}/{LIMITE_RESENHA}
                  </span>
                  <button
                    disabled={!resenha.trim()}
                    className="rounded-full bg-blue-600 px-5 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    Publicar
                  </button>
                </div>
              </form>
            ) : (
              <div className="mb-6 flex items-center gap-2 rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
                <span aria-hidden>🔒</span>
                {lido
                  ? 'Leitura concluída: resenhas travadas. Volte para "Lendo" para escrever novamente.'
                  : 'Marque o livro como "Lendo" para começar a escrever resenhas.'}
              </div>
            )}

            {livro.resenhas.length === 0 ? (
              <p className="text-sm text-slate-400">Nenhuma resenha ainda.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {livro.resenhas.map((r) => (
                  <li key={r.id} className="group flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className="whitespace-pre-line">{r.texto}</p>
                      <p className="mt-1 text-xs text-slate-400">{formatarData(r.criado_em)}</p>
                    </div>
                    {lendo && (
                      <button
                        onClick={() => apagarResenha(r.id)}
                        className="text-xs text-red-500 opacity-0 transition group-hover:opacity-100"
                      >
                        Apagar
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}

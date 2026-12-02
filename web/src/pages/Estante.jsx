import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Capa from '../components/Capa'
import FormLivro from '../components/FormLivro'
import { useToast } from '../components/Toast'
import { STATUS } from '../status'

export default function Estante() {
  const [livros, setLivros] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('todos')
  const toast = useToast()

  useEffect(() => {
    api
      .listar()
      .then(setLivros)
      .catch((e) => toast(e.message, 'erro'))
      .finally(() => setCarregando(false))
  }, [toast])

  async function cadastrar(dados) {
    try {
      const novo = await api.criar(dados)
      setLivros((atual) => [novo, ...atual])
      toast('Livro cadastrado!')
    } catch (e) {
      toast(e.message, 'erro')
      throw e
    }
  }

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    return livros.filter(
      (l) =>
        (filtro === 'todos' || l.status === filtro) &&
        (!termo || l.titulo.toLowerCase().includes(termo) || l.autor?.toLowerCase().includes(termo)),
    )
  }, [livros, busca, filtro])

  const filtros = [['todos', 'Todos'], ...Object.entries(STATUS).map(([k, s]) => [k, s.label])]

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-6">
        <h2 className="mb-5 text-lg font-bold text-blue-700">Cadastrar livro</h2>
        <FormLivro onSubmit={cadastrar} />
      </aside>

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">
            Minha estante{' '}
            <span className="ml-1 rounded-full bg-slate-200 px-2.5 py-0.5 align-middle text-sm text-slate-600">
              {livros.length}
            </span>
          </h1>
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por título ou autor..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:w-64"
          />
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {filtros.map(([valor, label]) => (
            <button
              key={valor}
              onClick={() => setFiltro(valor)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                filtro === valor ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-blue-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {carregando ? (
          <p className="text-slate-500">Carregando...</p>
        ) : visiveis.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 p-12 text-center text-slate-500">
            {livros.length === 0 ? 'Sua estante está vazia. Cadastre o primeiro livro!' : 'Nenhum livro encontrado.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
            {visiveis.map((livro) => (
              <Link key={livro.id} to={`/livros/${livro.id}`} className="group">
                <div className="transition duration-200 group-hover:-translate-y-1.5 group-hover:rotate-[-1deg]">
                  <Capa livro={livro} />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {livro.ano_publicacao ? `Publicado em ${livro.ano_publicacao}` : 'Ano não informado'}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

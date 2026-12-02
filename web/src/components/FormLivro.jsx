import { useState } from 'react'
import { STATUS } from '../status'

const ANO_ATUAL = new Date().getFullYear()
const vazio = { titulo: '', autor: '', ano_publicacao: '', status: 'nao_lido' }

export default function FormLivro({ inicial, onSubmit, textoBotao = 'Cadastrar livro', onCancelar }) {
  const [form, setForm] = useState(() => ({ ...vazio, ...inicial, ano_publicacao: inicial?.ano_publicacao ?? '' }))
  const [enviando, setEnviando] = useState(false)

  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    try {
      await onSubmit({ ...form, ano_publicacao: form.ano_publicacao === '' ? null : Number(form.ano_publicacao) })
      if (!inicial) setForm(vazio)
    } finally {
      setEnviando(false)
    }
  }

  const input =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100'

  return (
    <form onSubmit={enviar} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">
          Nome do livro <span className="text-red-500">*</span>
        </span>
        <input className={input} value={form.titulo} onChange={alterar('titulo')} maxLength={255} required />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">Autor</span>
        <input className={input} value={form.autor ?? ''} onChange={alterar('autor')} maxLength={255} />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">Ano de publicação</span>
        <input
          className={input}
          type="number"
          min={1}
          max={ANO_ATUAL}
          value={form.ano_publicacao}
          onChange={alterar('ano_publicacao')}
        />
      </label>

      <div>
        <span className="mb-1 block text-sm font-medium">Situação</span>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
          {Object.entries(STATUS).map(([valor, s]) => (
            <button
              key={valor}
              type="button"
              onClick={() => setForm({ ...form, status: valor })}
              className={`rounded-md py-1.5 text-xs font-semibold transition ${
                form.status === valor ? s.ativo : 'text-slate-500 hover:bg-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          disabled={enviando}
          className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {enviando ? 'Salvando...' : textoBotao}
        </button>
        {onCancelar && (
          <button
            type="button"
            onClick={onCancelar}
            className="rounded-lg px-4 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}

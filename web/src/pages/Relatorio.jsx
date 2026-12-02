import { useEffect, useState } from 'react'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { api } from '../api'
import Estrelas from '../components/Estrelas'
import { useToast } from '../components/Toast'
import { STATUS } from '../status'

export default function Relatorio() {
  const [dados, setDados] = useState(null)
  const toast = useToast()

  useEffect(() => {
    api
      .relatorio()
      .then(setDados)
      .catch((e) => toast(e.message, 'erro'))
  }, [toast])

  if (!dados) return <p className="text-slate-500">Carregando...</p>

  const { totais, media } = dados
  const total = Object.values(totais).reduce((a, b) => a + b, 0)
  const percentualLido = total ? Math.round((totais.lido / total) * 100) : 0
  const grafico = Object.entries(STATUS).map(([chave, s]) => ({ nome: s.label, valor: totais[chave], cor: s.cor }))

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Relatório de leitura</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {Object.entries(STATUS).map(([chave, s]) => (
          <div key={chave} className="rounded-2xl border-l-8 bg-white p-5 shadow-sm" style={{ borderColor: s.cor }}>
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="text-4xl font-bold">{totais[chave]}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-blue-700">Proporção da estante</h2>
          {total === 0 ? (
            <p className="py-16 text-center text-slate-400">Cadastre alguns livros para ver o gráfico.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie isAnimationActive={false} data={grafico} dataKey="valor" nameKey="nome" outerRadius={110} stroke="#fff" strokeWidth={3}>
                  {grafico.map((item) => (
                    <Cell key={item.nome} fill={item.cor} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          )}
        </section>

        <section className="space-y-6 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-blue-700">Resumo</h2>
          <p>
            Livros cadastrados: <strong>{total}</strong>
          </p>
          <div>
            <p className="mb-2">
              Você já concluiu <strong>{percentualLido}%</strong> da sua estante.
            </p>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${percentualLido}%` }} />
            </div>
          </div>
          <div>
            <p className="mb-1">Média das avaliações:</p>
            {media !== null ? (
              <div className="flex items-center gap-3">
                <strong className="text-2xl">{media.toFixed(1)}</strong>
                <Estrelas nota={Math.round(media)} />
              </div>
            ) : (
              <p className="text-slate-400">Nenhum livro avaliado ainda.</p>
            )}
          </div>
        </section>
      </div>
    </>
  )
}

export const LIMITE_RESENHA = 120

export const STATUS = {
  nao_lido: {
    label: 'Não lido',
    badge: 'bg-red-100 text-red-700',
    faixa: 'border-red-500',
    ativo: 'bg-red-500 text-white shadow-sm',
    cor: '#ef4444',
  },
  lendo: {
    label: 'Lendo',
    badge: 'bg-amber-100 text-amber-800',
    faixa: 'border-amber-400',
    ativo: 'bg-amber-400 text-amber-950 shadow-sm',
    cor: '#facc15',
  },
  lido: {
    label: 'Lido',
    badge: 'bg-emerald-100 text-emerald-700',
    faixa: 'border-emerald-500',
    ativo: 'bg-emerald-500 text-white shadow-sm',
    cor: '#22c55e',
  },
}

export function formatarData(data) {
  return new Date(data.replace(' ', 'T')).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

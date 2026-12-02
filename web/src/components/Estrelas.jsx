export default function Estrelas({ nota = 0, onChange, tamanho = 'text-2xl' }) {
  const editavel = Boolean(onChange)

  return (
    <div className={`flex gap-1 ${tamanho}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!editavel}
          onClick={() => onChange(n === nota ? n - 1 : n)}
          className={`${n <= nota ? 'text-amber-400' : 'text-slate-300'} ${
            editavel ? 'cursor-pointer transition hover:scale-110' : 'cursor-default'
          }`}
          aria-label={`${n} estrela${n > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  )
}

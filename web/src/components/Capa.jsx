import { STATUS } from '../status'
import StatusBadge from './StatusBadge'

export default function Capa({ livro, grande = false }) {
  return (
    <div
      className={`relative flex aspect-[2/3] flex-col items-center justify-center overflow-hidden rounded-l-sm rounded-r-xl border-b-8 bg-gradient-to-br from-blue-600 to-blue-900 p-4 pl-7 text-center font-capa text-white shadow-[inset_12px_0_0_rgba(0,0,0,0.25),0_8px_20px_rgba(15,23,42,0.25)] ${STATUS[livro.status].faixa}`}
    >
      <div className="absolute inset-y-0 left-3 w-px bg-white/15" />
      <StatusBadge status={livro.status} className="absolute right-2 top-2 font-sans" />
      <h3 className={`font-bold leading-snug break-words ${grande ? 'text-2xl' : 'text-base'}`}>{livro.titulo}</h3>
      {livro.autor && <p className={`mt-3 italic text-blue-100/90 ${grande ? 'text-base' : 'text-xs'}`}>{livro.autor}</p>}
    </div>
  )
}

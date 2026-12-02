import { NavLink, Route, Routes } from 'react-router-dom'
import Logo from './components/Logo'
import { ToastProvider } from './components/Toast'
import Estante from './pages/Estante'
import Livro from './pages/Livro'
import Relatorio from './pages/Relatorio'

function Link({ to, children }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
          isActive ? 'bg-white/15 text-white' : 'text-blue-100 hover:text-white'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <header className="bg-blue-700 shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 text-lg font-bold text-white">
            <span className="rounded-full bg-white p-1">
              <Logo className="h-7 w-7" />
            </span>
            elePHPolio
          </NavLink>
          <nav className="flex gap-1">
            <Link to="/">Livros</Link>
            <Link to="/relatorio">Relatório</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Estante />} />
          <Route path="/livros/:id" element={<Livro />} />
          <Route path="/relatorio" element={<Relatorio />} />
        </Routes>
      </main>
    </ToastProvider>
  )
}

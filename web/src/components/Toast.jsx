import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)

  const mostrar = useCallback((texto, tipo = 'sucesso') => {
    const id = Date.now()
    setToast({ id, texto, tipo })
    setTimeout(() => setToast((atual) => (atual?.id === id ? null : atual)), 3500)
  }, [])

  return (
    <ToastContext.Provider value={mostrar}>
      {children}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 rounded-xl px-5 py-3 text-sm font-medium text-white shadow-lg ${
            toast.tipo === 'erro' ? 'bg-red-600' : 'bg-blue-600'
          }`}
        >
          {toast.texto}
        </div>
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

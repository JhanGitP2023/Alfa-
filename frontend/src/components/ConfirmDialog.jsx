import { AlertTriangle } from 'lucide-react'

export default function ConfirmDialog({ open, onClose, onConfirm, title = '¿Estás seguro?', message, confirmText = 'Confirmar' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 animate-fade-in">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl animate-slide-up">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
          <AlertTriangle size={28} />
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold text-gray-800">{title}</h3>
        <p className="mt-1 text-sm text-gray-500">{message}</p>
        <div className="mt-6 flex gap-3">
          <button onClick={onClose} className="btn-ghost flex-1 bg-gray-100">Cancelar</button>
          <button onClick={onConfirm} className="btn-danger flex-1">{confirmText}</button>
        </div>
      </div>
    </div>
  )
}

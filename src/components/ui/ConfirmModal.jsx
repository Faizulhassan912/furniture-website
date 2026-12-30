function ConfirmModal({
  isOpen, onClose, onConfirm, title, message,
  confirmText = 'Confirm', cancelText = 'Cancel', isDestructive = true,
}) {
  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-bg-card border border-border rounded-2xl shadow-2xl overflow-hidden z-10 animate-modal-in">
        <div className="p-6 text-center">
          <h3 className="text-xl font-bold font-heading text-text mb-2">{title}</h3>
          <p className="text-sm text-text-light mb-6">{message}</p>
          <div className="flex gap-3 justify-center">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl font-medium text-sm text-text bg-bg-alt hover:bg-border transition-colors cursor-pointer"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={() => { onConfirm(); onClose(); }}
              className={`flex-1 px-4 py-2.5 rounded-xl font-medium text-sm text-white transition-colors cursor-pointer ${
                isDestructive
                  ? 'bg-red-500 hover:bg-red-600 shadow-md shadow-red-500/20'
                  : 'bg-primary hover:bg-primary/90 shadow-md shadow-primary/20'
              }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;

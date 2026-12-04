import { createPortal } from 'react-dom';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm Delete',
  onConfirm,
  onCancel,
  loading = false
}) {
  if (!isOpen) return null;

  return createPortal(
    <div className="modal-backdrop" onClick={onCancel}>
      <div
        className="modal-panel"
        style={{ maxWidth: 460 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'rgba(186, 36, 72, 0.25)',
              border: '1px solid rgba(255, 107, 129, 0.45)',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            <AlertTriangle size={22} color="#FF6B81" />
          </div>
          <h3 className="font-display" style={{ fontSize: '1.25rem' }}>
            {title}
          </h3>
        </div>

        <p style={{ color: '#D6E4FF', lineHeight: 1.6, margin: '0 0 22px' }}>{message}</p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" onClick={onCancel} disabled={loading} className="btn btn-outline-gold">
            <X size={16} /> Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={loading} className="btn btn-danger">
            <Trash2 size={16} /> {loading ? 'Removing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Save, X, Loader2, Sparkles } from 'lucide-react';
import { BLOG_CATEGORIES, calculateMetrics } from '../utils/formatters';

export default function BlogEditModal({ blog, onClose, onSave }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    content: '',
    writtenBy: '',
    category: 'Editorial',
    status: 'published'
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (blog) {
      setForm({
        title: blog.title || '',
        description: blog.description || '',
        content: blog.content || '',
        writtenBy: blog.writtenBy || '',
        category: blog.category || 'Editorial',
        status: blog.status || 'published'
      });
      setError('');
    }
  }, [blog]);

  if (!blog) return null;

  const { words, readTimeMinutes } = calculateMetrics(form.content);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }
    if (form.content.trim().length < 20) {
      setError('Content must be at least 20 characters.');
      return;
    }

    setSaving(true);
    try {
      await onSave(blog._id, form);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update blog.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={20} color="#F2C94C" />
            <h2 className="font-display" style={{ fontSize: '1.4rem' }}>
              Edit &amp; Update Story
            </h2>
          </div>
          <button type="button" onClick={onClose} className="btn btn-outline-gold btn-sm">
            <X size={16} /> Cancel
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'rgba(173, 35, 68, 0.3)',
              border: '1px solid #FF6B81',
              color: '#FFD5DC',
              marginBottom: 16,
              fontSize: '0.9rem'
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field-group">
            <label className="field-label">Title</label>
            <input
              className="mi-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={160}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div className="field-group">
              <label className="field-label">Written By</label>
              <input
                className="mi-input"
                value={form.writtenBy}
                onChange={(e) => setForm({ ...form, writtenBy: e.target.value })}
                maxLength={80}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Category</label>
              <select
                className="mi-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label">Status</label>
              <select
                className="mi-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Description</label>
            <textarea
              className="mi-textarea"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={400}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label">
              <span>Content</span>
              <span style={{ color: '#8EB0EA', fontWeight: 500 }}>
                {words} words · {readTimeMinutes} min read
              </span>
            </label>
            <textarea
              className="mi-textarea"
              rows={9}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" onClick={onClose} className="btn btn-outline-gold">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-gold btn-shimmer">
              {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
              {saving ? 'Updating...' : 'Update Blog'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

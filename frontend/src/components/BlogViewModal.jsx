import { createPortal } from 'react-dom';
import { X, Calendar, Clock, Eye, UserCheck, Edit3 } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';
import RichContentRenderer from './RichContentRenderer';

export default function BlogViewModal({ blog, canManage = false, onClose, onEdit }) {
  if (!blog) return null;

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 16,
            marginBottom: 18
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-gold">{blog.category || 'Editorial'}</span>
            <span className={`badge ${blog.status === 'draft' ? 'badge-warning' : 'badge-success'}`}>
              {blog.status === 'draft' ? 'Draft' : 'Published'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-outline-gold btn-sm"
            aria-label="Close reader"
          >
            <X size={16} /> Close
          </button>
        </div>

        <h2
          className="font-editorial"
          style={{
            fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
            lineHeight: 1.25,
            color: '#FFF5D6',
            marginBottom: 12
          }}
        >
          {blog.title}
        </h2>

        <p
          style={{
            fontSize: '1.05rem',
            color: '#A7C5FA',
            lineHeight: 1.6,
            margin: '0 0 18px'
          }}
        >
          {blog.description}
        </p>

        {/* Meta strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            padding: '12px 16px',
            borderRadius: 14,
            background: 'rgba(0, 75, 160, 0.28)',
            border: '1px solid rgba(242, 201, 76, 0.28)',
            marginBottom: 22,
            fontSize: '0.86rem',
            color: '#D6E4FF'
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#FFE285', fontWeight: 700 }}>
            <UserCheck size={15} /> Written by {blog.writtenBy}
            {blog.author?.username ? ` (@${blog.author.username})` : ''}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={15} color="#58A6FF" /> {formatDateTime(blog.publishedAt || blog.createdAt)}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Clock size={15} color="#58A6FF" /> {blog.readTimeMinutes || 1} min read
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Eye size={15} color="#58A6FF" /> {blog.views || 0} views
          </span>
        </div>

        {/* Full Content */}
        <div
          style={{
            padding: '20px 22px',
            borderRadius: 16,
            background: 'rgba(4, 18, 50, 0.72)',
            border: '1px solid rgba(64, 134, 244, 0.25)'
          }}
        >
          <RichContentRenderer content={blog.content} />
        </div>

        {canManage && onEdit && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(blog);
              }}
              className="btn btn-gold"
            >
              <Edit3 size={16} /> Edit This Story
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

import { Calendar, Clock, Eye, Edit3, Trash2, BookOpen, UserCheck } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

export default function BlogCard({
  blog,
  canManage = false,
  isOwner = false,
  isUpdated = false,
  isDeleting = false,
  onView,
  onEdit,
  onDelete
}) {
  const cardClasses = [
    'mi-glass-card',
    'mi-card-interactive',
    'animate-fade-up',
    isUpdated ? 'card-update-ripple' : '',
    isDeleting ? 'card-delete-ember' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={cardClasses}
      style={{
        padding: 22,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        position: 'relative'
      }}
    >
      {/* Top Category & Status Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap'
        }}
      >
        <span className="badge badge-gold">{blog.category || 'Editorial'}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {isUpdated && (
            <span className="badge badge-success" style={{ animation: 'fadeUp 0.25s ease' }}>
              Updated
            </span>
          )}
          {isOwner && <span className="badge badge-blue">Yours</span>}
          {blog.status === 'draft' ? (
            <span className="badge badge-warning">Draft</span>
          ) : (
            <span className="badge badge-success">Published</span>
          )}
        </div>
      </div>

      {/* Title & Description */}
      <div style={{ flex: 1 }}>
        <h3
          className="font-display"
          style={{
            fontSize: '1.25rem',
            lineHeight: 1.3,
            marginBottom: 8,
            color: '#FFF5D6'
          }}
        >
          {blog.title}
        </h3>
        <p
          style={{
            margin: 0,
            color: '#B8D0FA',
            fontSize: '0.92rem',
            lineHeight: 1.58,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {blog.description}
        </p>
      </div>

      {/* Written By & Timestamp */}
      <div
        style={{
          paddingTop: 12,
          borderTop: '1px solid rgba(242, 201, 76, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          fontSize: '0.82rem',
          color: '#8EB0EA'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#F5CC57', fontWeight: 600 }}>
            <UserCheck size={14} /> {blog.writtenBy}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Eye size={14} /> {blog.views || 0}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Calendar size={13} /> {formatDateTime(blog.publishedAt || blog.createdAt)}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Clock size={13} /> {blog.readTimeMinutes || 1} min read
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginTop: 4,
          flexWrap: 'wrap'
        }}
      >
        <button
          type="button"
          onClick={() => onView(blog)}
          className="btn btn-royal btn-sm btn-shimmer"
          style={{ flex: 1 }}
        >
          <BookOpen size={15} /> {canManage ? 'View' : 'Read Story'}
        </button>

        {canManage && (
          <>
            <button
              type="button"
              onClick={() => onEdit(blog)}
              className="btn btn-outline-gold btn-sm"
              title="Edit & Update Blog"
            >
              <Edit3 size={15} /> Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(blog)}
              className="btn btn-danger btn-sm"
              title="Delete Blog"
            >
              <Trash2 size={15} /> Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
}

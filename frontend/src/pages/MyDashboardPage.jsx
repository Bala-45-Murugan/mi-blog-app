import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PenTool,
  Search,
  BookOpen,
  FileText,
  Sparkles,
  Eye,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useBlogs } from '../hooks/useBlogs';
import { BLOG_CATEGORIES } from '../utils/formatters';
import { fireUpdateSparkle } from '../utils/effects';
import BlogCard from '../components/BlogCard';
import BlogViewModal from '../components/BlogViewModal';
import BlogEditModal from '../components/BlogEditModal';
import ConfirmModal from '../components/ConfirmModal';

export default function MyDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    blogs,
    loading,
    error,
    recentlyUpdatedId,
    deletingId,
    fetchMyBlogs,
    updateBlog,
    deleteBlog
  } = useBlogs();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [viewingBlog, setViewingBlog] = useState(null);
  const [editingBlog, setEditingBlog] = useState(null);
  const [deletingBlogTarget, setDeletingBlogTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMyBlogs({ search, category, status: statusFilter });
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchMyBlogs, search, category, statusFilter]);

  const publishedCount = blogs.filter((b) => b.status === 'published').length;
  const draftCount = blogs.filter((b) => b.status === 'draft').length;
  const totalViews = blogs.reduce((sum, b) => sum + (b.views || 0), 0);

  const handleUpdate = async (blogId, formData) => {
    await updateBlog(blogId, formData);
    fireUpdateSparkle();
    showToast('Blog updated with Royal Blue & Gold brilliance!', 'gold');
  };

  const handleConfirmDelete = async () => {
    if (!deletingBlogTarget) return;
    const targetId = deletingBlogTarget._id;
    setDeletingBlogTarget(null);
    try {
      await deleteBlog(targetId);
      showToast('Blog dissolved from your locker.', 'info');
    } catch (err) {
      showToast(err.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Hero Banner */}
      <section
        className="mi-glass-card"
        style={{
          padding: '26px 30px',
          background:
            'linear-gradient(125deg, rgba(0, 75, 160, 0.78), rgba(7, 29, 73, 0.9) 62%, rgba(242, 201, 76, 0.2))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          flexWrap: 'wrap'
        }}
      >
        <div>
          <span className="badge badge-gold" style={{ marginBottom: 8 }}>
            My Personal Locker
          </span>
          <h1 className="font-display" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)' }}>
            Welcome, {user?.fullName}
          </h1>
          <p style={{ margin: '6px 0 0', color: '#B8D0FA', fontSize: '0.95rem' }}>
            {user?.tagline || 'Paltan Storyteller'} · View, refine, update, or remove your stories below.
          </p>
        </div>

        <Link to="/create" className="btn btn-gold btn-shimmer">
          <PenTool size={17} /> Create New Blog
        </Link>
      </section>

      {/* Personal Stats */}
      <section className="stats-grid">
        <div className="mi-glass-card" style={{ padding: '18px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: '#8EB0EA', fontSize: '0.84rem', fontWeight: 600 }}>MY STORIES</span>
            <BookOpen size={18} color="#F2C94C" />
          </div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 800, marginTop: 6 }}>
            {blogs.length}
          </div>
        </div>

        <div className="mi-glass-card" style={{ padding: '18px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: '#8EB0EA', fontSize: '0.84rem', fontWeight: 600 }}>PUBLISHED</span>
            <Sparkles size={18} color="#2CE6A4" />
          </div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 800, marginTop: 6 }}>
            {publishedCount}
          </div>
        </div>

        <div className="mi-glass-card" style={{ padding: '18px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: '#8EB0EA', fontSize: '0.84rem', fontWeight: 600 }}>DRAFTS</span>
            <FileText size={18} color="#F7C744" />
          </div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 800, marginTop: 6 }}>
            {draftCount}
          </div>
        </div>

        <div className="mi-glass-card" style={{ padding: '18px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: '#8EB0EA', fontSize: '0.84rem', fontWeight: 600 }}>TOTAL READS</span>
            <Eye size={18} color="#58A6FF" />
          </div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 800, marginTop: 6 }}>
            {totalViews}
          </div>
        </div>
      </section>

      {/* Filters Bar */}
      <section
        className="mi-glass-card"
        style={{
          padding: 18,
          display: 'grid',
          gridTemplateColumns: '1.4fr 0.8fr 0.8fr',
          gap: 12
        }}
      >
        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            color="#8EB0EA"
            style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            className="mi-input"
            style={{ paddingLeft: 38 }}
            placeholder="Search your blogs by title, description, or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="mi-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {BLOG_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="mi-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          <option value="published">Published Only</option>
          <option value="draft">Drafts Only</option>
        </select>
      </section>

      {error && (
        <div className="mi-glass-card" style={{ padding: 18, borderColor: '#FF6B81', color: '#FFD5DC' }}>
          {error}
        </div>
      )}

      {/* Blog Grid */}
      {loading ? (
        <div className="mi-glass-card" style={{ padding: 48, textAlign: 'center' }}>
          <Loader2 size={28} className="spin" color="#F2C94C" />
          <p style={{ marginTop: 10, color: '#A8C4F5' }}>Loading your stories from MongoDB...</p>
        </div>
      ) : blogs.length === 0 ? (
        <div className="mi-glass-card" style={{ padding: 48, textAlign: 'center' }}>
          <h3 className="font-display" style={{ fontSize: '1.4rem', marginBottom: 8 }}>
            No Stories in Your Locker Yet
          </h3>
          <p style={{ color: '#A8C4F5', marginBottom: 20 }}>
            Step into Paltan Ink Studio and publish your very first story!
          </p>
          <Link to="/create" className="btn btn-gold btn-shimmer">
            <PenTool size={16} /> Write Your First Blog
          </Link>
        </div>
      ) : (
        <section className="blogs-grid">
          {blogs.map((blog) => (
            <BlogCard
              key={blog._id}
              blog={blog}
              canManage={true}
              isOwner={true}
              isUpdated={recentlyUpdatedId === blog._id}
              isDeleting={deletingId === blog._id}
              onView={setViewingBlog}
              onEdit={setEditingBlog}
              onDelete={setDeletingBlogTarget}
            />
          ))}
        </section>
      )}

      {/* Modals */}
      <BlogViewModal
        blog={viewingBlog}
        canManage={true}
        onClose={() => setViewingBlog(null)}
        onEdit={setEditingBlog}
      />

      <BlogEditModal
        blog={editingBlog}
        onClose={() => setEditingBlog(null)}
        onSave={handleUpdate}
      />

      <ConfirmModal
        isOpen={Boolean(deletingBlogTarget)}
        title="Delete Story Permanently?"
        message={`Are you sure you want to delete "${deletingBlogTarget?.title}"? This cannot be undone.`}
        confirmLabel="Dissolve & Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingBlogTarget(null)}
      />
    </div>
  );
}

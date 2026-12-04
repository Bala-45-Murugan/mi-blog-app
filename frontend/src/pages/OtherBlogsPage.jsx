import { useEffect, useState } from 'react';
import { Compass, Search, Lock, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBlogs } from '../hooks/useBlogs';
import { apiRequest } from '../utils/api';
import { BLOG_CATEGORIES } from '../utils/formatters';
import BlogCard from '../components/BlogCard';
import BlogViewModal from '../components/BlogViewModal';

export default function OtherBlogsPage() {
  const { user } = useAuth();
  const { blogs, setBlogs, loading, error, fetchOtherBlogs } = useBlogs();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [excludeMine, setExcludeMine] = useState(false);
  const [viewingBlog, setViewingBlog] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOtherBlogs({ search, category, excludeMine });
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchOtherBlogs, search, category, excludeMine]);

  const handleReadStory = async (blog) => {
    setViewingBlog(blog);
    try {
      const data = await apiRequest(`/blogs/${blog._id}?trackView=true`);
      if (data.blog) {
        setViewingBlog(data.blog);
        setBlogs((prev) => prev.map((b) => (b._id === blog._id ? data.blog : b)));
      }
    } catch {
      // Keep showing cached modal data if view tracking fails
    }
  };

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header Banner */}
      <section
        className="mi-glass-card"
        style={{
          padding: '26px 30px',
          background:
            'linear-gradient(125deg, rgba(0, 75, 160, 0.75), rgba(6, 27, 71, 0.92) 65%, rgba(242, 201, 76, 0.18))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Compass size={18} color="#F2C94C" />
            <span className="badge badge-gold">Community Stand · Read Only</span>
          </div>
          <h1 className="font-display" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)' }}>
            Other Blogs Across the Paltan
          </h1>
          <p style={{ margin: '6px 0 0', color: '#B8D0FA', fontSize: '0.94rem' }}>
            Explore published stories from all authors. Stories here are strictly read-only.
          </p>
        </div>

        <div
          className="badge badge-blue"
          style={{ padding: '9px 14px', textTransform: 'none', fontSize: '0.84rem' }}
        >
          <Lock size={14} color="#F2C94C" /> Read-Only Discovery Mode
        </div>
      </section>

      {/* Search & Filter Controls */}
      <section
        className="mi-glass-card"
        style={{
          padding: 18,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap'
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search
            size={16}
            color="#8EB0EA"
            style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            className="mi-input"
            style={{ paddingLeft: 38 }}
            placeholder="Search community stories or authors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="mi-select"
          style={{ width: 190 }}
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

        <button
          type="button"
          onClick={() => setExcludeMine((v) => !v)}
          className={`btn btn-sm ${excludeMine ? 'btn-gold' : 'btn-outline-gold'}`}
        >
          {excludeMine ? 'Showing: Other Authors Only' : 'Showing: All Users'}
        </button>
      </section>

      {error && (
        <div className="mi-glass-card" style={{ padding: 18, borderColor: '#FF6B81', color: '#FFD5DC' }}>
          {error}
        </div>
      )}

      {/* Read-Only Grid */}
      {loading ? (
        <div className="mi-glass-card" style={{ padding: 48, textAlign: 'center' }}>
          <Loader2 size={28} className="spin" color="#F2C94C" />
          <p style={{ marginTop: 10, color: '#A8C4F5' }}>Fetching community stories...</p>
        </div>
      ) : blogs.length === 0 ? (
        <div className="mi-glass-card" style={{ padding: 48, textAlign: 'center' }}>
          <h3 className="font-display" style={{ fontSize: '1.35rem', marginBottom: 8 }}>
            No Published Community Blogs Found
          </h3>
          <p style={{ color: '#A8C4F5', margin: 0 }}>
            Try adjusting your search or category filters, or publish a story in Create Blog!
          </p>
        </div>
      ) : (
        <section className="blogs-grid">
          {blogs.map((blog) => {
            const ownerId = blog.author?._id || blog.author;
            const isMine = ownerId === user?._id || ownerId === user?.id;
            return (
              <BlogCard
                key={blog._id}
                blog={blog}
                canManage={false}
                isOwner={isMine}
                onView={handleReadStory}
              />
            );
          })}
        </section>
      )}

      {/* Strictly Read-Only View Modal */}
      <BlogViewModal
        blog={viewingBlog}
        canManage={false}
        onClose={() => setViewingBlog(null)}
      />
    </div>
  );
}

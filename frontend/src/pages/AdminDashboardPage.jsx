import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ShieldCheck,
  Users,
  BookOpen,
  Eye,
  Edit3,
  Trash2,
  UserCheck,
  UserX,
  Search,
  RefreshCw,
  Loader2,
  X,
  Save,
  Activity,
  CircleCheck,
  CircleX,
  Clock3
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import { formatDateTime } from '../utils/formatters';
import { fireUpdateSparkle } from '../utils/effects';
import BlogViewModal from '../components/BlogViewModal';
import BlogEditModal from '../components/BlogEditModal';
import ConfirmModal from '../components/ConfirmModal';

function UserEditModal({ user, onClose, onSave }) {
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    tagline: '',
    bio: '',
    status: 'active',
    role: 'user'
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || '',
        username: user.username || '',
        email: user.email || '',
        tagline: user.tagline || '',
        bio: user.bio || '',
        status: user.status || 'active',
        role: user.role || 'user'
      });
      setError('');
    }
  }, [user]);

  if (!user) return null;

  const isPrimaryAdmin = user.username === 'admin123';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave(user._id, form);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update user.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18
          }}
        >
          <h2 className="font-display" style={{ fontSize: '1.35rem' }}>
            Manage User: @{user.username}
          </h2>
          <button type="button" onClick={onClose} className="btn btn-outline-gold btn-sm">
            <X size={16} /> Close
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'rgba(173, 35, 68, 0.28)',
              border: '1px solid #FF6B81',
              color: '#FFD5DC',
              marginBottom: 14,
              fontSize: '0.88rem'
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field-group">
              <label className="field-label">Full Name</label>
              <input
                className="mi-input"
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Username</label>
              <input
                className="mi-input"
                value={form.username}
                disabled={isPrimaryAdmin}
                onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Email</label>
            <input
              type="email"
              className="mi-input"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field-group">
              <label className="field-label">Status</label>
              <select
                className="mi-select"
                value={form.status}
                disabled={isPrimaryAdmin}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>

            <div className="field-group">
              <label className="field-label">Role</label>
              <select
                className="mi-select"
                value={form.role}
                disabled={isPrimaryAdmin}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Tagline</label>
            <input
              className="mi-input"
              value={form.tagline}
              onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" onClick={onClose} className="btn btn-outline-gold">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-gold">
              {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
              {saving ? 'Saving...' : 'Save User'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default function AdminDashboardPage() {
  const { showToast } = useToast();

  const [overview, setOverview] = useState({
    stats: {
      totalUsers: 0,
      activeUsers: 0,
      suspendedUsers: 0,
      totalBlogs: 0,
      publishedBlogs: 0,
      draftBlogs: 0,
      totalViews: 0
    },
    users: [],
    blogs: []
  });
  const [loading, setLoading] = useState(true);
  const [blogSearch, setBlogSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [auditLogs, setAuditLogs] = useState([]);
  const [loginEvents, setLoginEvents] = useState([]);

  const [viewingBlog, setViewingBlog] = useState(null);
  const [editingBlog, setEditingBlog] = useState(null);
  const [deletingBlog, setDeletingBlog] = useState(null);
  const [recentlyUpdatedBlogId, setRecentlyUpdatedBlogId] = useState(null);

  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [data, auditData, loginData] = await Promise.all([
        apiRequest('/admin/overview'),
        apiRequest('/admin/audit-logs'),
        apiRequest('/admin/login-history')
      ]);
      setOverview(data);
      setAuditLogs(auditData.entries);
      setLoginEvents(loginData.entries);
    } catch (err) {
      showToast(err.message || 'Failed to load admin overview.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const handleUpdateBlog = async (blogId, formData) => {
    await apiRequest(`/admin/blogs/${blogId}`, {
      method: 'PUT',
      body: JSON.stringify(formData)
    });
    setRecentlyUpdatedBlogId(blogId);
    setTimeout(() => setRecentlyUpdatedBlogId(null), 1600);
    fireUpdateSparkle();
    showToast('Blog updated by Administrator.', 'gold');
    await fetchOverview();
  };

  const handleDeleteBlog = async () => {
    if (!deletingBlog) return;
    const id = deletingBlog._id;
    setDeletingBlog(null);
    try {
      await apiRequest(`/admin/blogs/${id}`, { method: 'DELETE' });
      showToast('Blog removed by Administrator.', 'info');
      await fetchOverview();
    } catch (err) {
      showToast(err.message || 'Failed to delete blog.', 'error');
    }
  };

  const handleUpdateUser = async (userId, formData) => {
    await apiRequest(`/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(formData)
    });
    showToast('User account updated.', 'gold');
    await fetchOverview();
  };

  const handleToggleSuspend = async (u) => {
    const nextStatus = u.status === 'active' ? 'suspended' : 'active';
    try {
      await apiRequest(`/admin/users/${u._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      showToast(
        `User @${u.username} is now ${nextStatus}.`,
        nextStatus === 'active' ? 'success' : 'info'
      );
      await fetchOverview();
    } catch (err) {
      showToast(err.message || 'Status update failed.', 'error');
    }
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    const id = deletingUser._id;
    setDeletingUser(null);
    try {
      const data = await apiRequest(`/admin/users/${id}`, { method: 'DELETE' });
      showToast(data.message || 'User deleted.', 'info');
      await fetchOverview();
    } catch (err) {
      showToast(err.message || 'Could not delete user.', 'error');
    }
  };

  const filteredBlogs = overview.blogs.filter((b) => {
    const q = blogSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      b.title?.toLowerCase().includes(q) ||
      b.writtenBy?.toLowerCase().includes(q) ||
      b.category?.toLowerCase().includes(q) ||
      b.author?.username?.toLowerCase().includes(q)
    );
  });

  const filteredUsers = overview.users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      {/* Command Header */}
      <section
        className="mi-glass-card"
        style={{
          padding: '26px 30px',
          background:
            'linear-gradient(125deg, rgba(0, 75, 160, 0.82), rgba(6, 26, 70, 0.94) 60%, rgba(242, 201, 76, 0.24))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <ShieldCheck size={19} color="#FFE285" />
            <span className="badge badge-gold">Admin Command Center</span>
          </div>
          <h1 className="font-display" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)' }}>
            Unified Blog &amp; User Operations
          </h1>
          <p style={{ margin: '6px 0 0', color: '#B8D0FA', fontSize: '0.94rem' }}>
            Full oversight of every author account and every published or draft blog in one place.
          </p>
        </div>

        <button type="button" onClick={fetchOverview} className="btn btn-gold btn-shimmer">
          <RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh Live Data
        </button>
      </section>

      {/* Unified KPI Grid */}
      <section className="stats-grid">
        <div className="mi-glass-card" style={{ padding: '18px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#8EB0EA', fontSize: '0.82rem', fontWeight: 700 }}>
            <span>TOTAL USERS</span>
            <Users size={18} color="#F2C94C" />
          </div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 800, marginTop: 6 }}>
            {overview.stats.totalUsers}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#9EC8FF', marginTop: 4 }}>
            {overview.stats.activeUsers} active · {overview.stats.suspendedUsers} suspended
          </div>
        </div>

        <div className="mi-glass-card" style={{ padding: '18px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#8EB0EA', fontSize: '0.82rem', fontWeight: 700 }}>
            <span>ALL BLOGS</span>
            <BookOpen size={18} color="#58A6FF" />
          </div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 800, marginTop: 6 }}>
            {overview.stats.totalBlogs}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#9EC8FF', marginTop: 4 }}>
            {overview.stats.publishedBlogs} published · {overview.stats.draftBlogs} drafts
          </div>
        </div>

        <div className="mi-glass-card" style={{ padding: '18px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#8EB0EA', fontSize: '0.82rem', fontWeight: 700 }}>
            <span>COMMUNITY READS</span>
            <Eye size={18} color="#2CE6A4" />
          </div>
          <div className="font-display" style={{ fontSize: '2rem', fontWeight: 800, marginTop: 6 }}>
            {overview.stats.totalViews}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#9EC8FF', marginTop: 4 }}>
            Across all published stories
          </div>
        </div>
      </section>

      {/* Section 1: All Blogs Management */}
      <section className="mi-glass-card" style={{ padding: 24 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
            marginBottom: 18
          }}
        >
          <div>
            <h2 className="font-display" style={{ fontSize: '1.45rem' }}>
              All Users&apos; Blogs ({filteredBlogs.length})
            </h2>
            <p style={{ margin: '4px 0 0', color: '#8EB0EA', fontSize: '0.88rem' }}>
              View, read, edit, update, or delete any blog across the platform.
            </p>
          </div>

          <div style={{ position: 'relative', minWidth: 270 }}>
            <Search
              size={15}
              color="#8EB0EA"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              className="mi-input"
              style={{ paddingLeft: 36, paddingTop: 9, paddingBottom: 9 }}
              placeholder="Filter blogs by title, author, category..."
              value={blogSearch}
              onChange={(e) => setBlogSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="mi-table-wrap">
          <table className="mi-table">
            <thead>
              <tr>
                <th>Blog Title &amp; Description</th>
                <th>Written By / Account</th>
                <th>Category</th>
                <th>Status</th>
                <th>Date &amp; Time</th>
                <th>Views</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#8EB0EA' }}>
                    {loading ? 'Loading blogs...' : 'No blogs match your filter.'}
                  </td>
                </tr>
              ) : (
                filteredBlogs.map((blog) => (
                  <tr
                    key={blog._id}
                    className={recentlyUpdatedBlogId === blog._id ? 'card-update-ripple' : ''}
                  >
                    <td style={{ maxWidth: 300 }}>
                      <div style={{ fontWeight: 700, color: '#FFF5D6', marginBottom: 3 }}>
                        {blog.title}
                      </div>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: '#8EB0EA',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {blog.description}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#FFE285' }}>{blog.writtenBy}</div>
                      <div style={{ fontSize: '0.78rem', color: '#8EB0EA' }}>
                        @{blog.author?.username || 'unknown'}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-gold">{blog.category}</span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          blog.status === 'published' ? 'badge-success' : 'badge-warning'
                        }`}
                      >
                        {blog.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                      {formatDateTime(blog.publishedAt || blog.createdAt)}
                    </td>
                    <td>{blog.views || 0}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-royal btn-sm"
                          onClick={() => setViewingBlog(blog)}
                          title="Read Blog"
                        >
                          <Eye size={14} /> View
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-gold btn-sm"
                          onClick={() => setEditingBlog(blog)}
                          title="Edit & Update Blog"
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeletingBlog(blog)}
                          title="Delete Blog"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: All Users Management */}
      <section className="mi-glass-card" style={{ padding: 24 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
            marginBottom: 18
          }}
        >
          <div>
            <h2 className="font-display" style={{ fontSize: '1.45rem' }}>
              Registered Users Directory ({filteredUsers.length})
            </h2>
            <p style={{ margin: '4px 0 0', color: '#8EB0EA', fontSize: '0.88rem' }}>
              Inspect user details, update profiles/roles, suspend or activate accounts, and remove users.
            </p>
          </div>

          <div style={{ position: 'relative', minWidth: 270 }}>
            <Search
              size={15}
              color="#8EB0EA"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              className="mi-input"
              style={{ paddingLeft: 36, paddingTop: 9, paddingBottom: 9 }}
              placeholder="Filter users by name, username, email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="mi-table-wrap">
          <table className="mi-table">
            <thead>
              <tr>
                <th>Author</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Blogs</th>
                <th>Joined</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#8EB0EA' }}>
                    {loading ? 'Loading users...' : 'No users found.'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isPrimaryAdmin = u.username === 'admin123';
                  return (
                    <tr key={u._id}>
                      <td>
                        <div style={{ fontWeight: 700, color: '#FFF5D6' }}>{u.fullName}</div>
                        <div style={{ fontSize: '0.8rem', color: '#F2C94C' }}>@{u.username}</div>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-gold' : 'badge-blue'}`}>
                          {u.role}
                        </span>
                        <div style={{ marginTop: 5 }}>
                          <span className={`badge ${u.isEmailVerified === false ? 'badge-warning' : 'badge-success'}`}>
                            {u.isEmailVerified === false ? 'Email unverified' : 'Email verified'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            u.status === 'active' ? 'badge-success' : 'badge-danger'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700 }}>{u.blogCount ?? 0}</td>
                      <td style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                        {formatDateTime(u.createdAt)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-outline-gold btn-sm"
                            onClick={() => setEditingUser(u)}
                            title="Edit User"
                          >
                            <Edit3 size={14} /> Edit
                          </button>

                          {!isPrimaryAdmin && (
                            <>
                              <button
                                type="button"
                                className="btn btn-royal btn-sm"
                                onClick={() => handleToggleSuspend(u)}
                                title={u.status === 'active' ? 'Suspend User' : 'Activate User'}
                              >
                                {u.status === 'active' ? (
                                  <>
                                    <UserX size={14} /> Suspend
                                  </>
                                ) : (
                                  <>
                                    <UserCheck size={14} /> Activate
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => setDeletingUser(u)}
                                title="Delete User"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mi-glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <Clock3 size={20} color="#F2C94C" />
          <div>
            <h2 className="font-display" style={{ fontSize: '1.45rem' }}>Recent Login Activity</h2>
            <p style={{ margin: '4px 0 0', color: '#8EB0EA', fontSize: '0.88rem' }}>Successful and failed login attempts across user and admin accounts.</p>
          </div>
        </div>
        <div className="mi-table-wrap">
          <table className="mi-table">
            <thead><tr><th>Account</th><th>Result</th><th>Reason</th><th>IP Address</th><th>When</th></tr></thead>
            <tbody>
              {loginEvents.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 22, color: '#8EB0EA' }}>{loading ? 'Loading login history...' : 'No login attempts recorded yet.'}</td></tr>
              ) : loginEvents.map((entry) => (
                <tr key={entry._id}>
                  <td>{entry.user?.username ? `@${entry.user.username}` : 'Unmatched account'}</td>
                  <td>
                    <span className={`badge ${entry.success ? 'badge-success' : 'badge-danger'}`}>
                      {entry.success ? <CircleCheck size={13} /> : <CircleX size={13} />}
                      {entry.success ? 'Successful' : 'Failed'}
                    </span>
                  </td>
                  <td>{entry.reason || '—'}</td>
                  <td>{entry.ipAddress || 'Unavailable'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(entry.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mi-glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <Activity size={20} color="#F2C94C" />
          <div>
            <h2 className="font-display" style={{ fontSize: '1.45rem' }}>Audit Trail</h2>
            <p style={{ margin: '4px 0 0', color: '#8EB0EA', fontSize: '0.88rem' }}>Recent account, authentication, and content-management actions.</p>
          </div>
        </div>
        <div className="mi-table-wrap">
          <table className="mi-table">
            <thead><tr><th>Action</th><th>Actor</th><th>Target</th><th>Details</th><th>When</th></tr></thead>
            <tbody>
              {auditLogs.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 22, color: '#8EB0EA' }}>{loading ? 'Loading audit trail...' : 'No audit events recorded yet.'}</td></tr>
              ) : auditLogs.map((entry) => (
                <tr key={entry._id}>
                  <td><span className="badge badge-gold">{entry.action}</span></td>
                  <td>{entry.actor?.username ? `@${entry.actor.username}` : entry.actorRole || 'system'}</td>
                  <td>{entry.targetType || '—'}{entry.targetId ? ` · ${entry.targetId}` : ''}</td>
                  <td>{entry.details || '—'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(entry.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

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
        onSave={handleUpdateBlog}
      />

      <ConfirmModal
        isOpen={Boolean(deletingBlog)}
        title="Delete Blog as Administrator?"
        message={`Permanently delete "${deletingBlog?.title}" by ${deletingBlog?.writtenBy}?`}
        confirmLabel="Delete Blog"
        onConfirm={handleDeleteBlog}
        onCancel={() => setDeletingBlog(null)}
      />

      <UserEditModal
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSave={handleUpdateUser}
      />

      <ConfirmModal
        isOpen={Boolean(deletingUser)}
        title="Delete User & Their Blogs?"
        message={`This will permanently remove @${deletingUser?.username} and all ${deletingUser?.blogCount || 0} of their blogs from MongoDB.`}
        confirmLabel="Delete User"
        onConfirm={handleDeleteUser}
        onCancel={() => setDeletingUser(null)}
      />
    </div>
  );
}

import { useCallback, useState } from 'react';
import { apiRequest } from '../utils/api';

/**
 * Custom hook encapsulating blog CRUD operations and lifecycle animation states.
 */
export function useBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentlyUpdatedId, setRecentlyUpdatedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchMyBlogs = useCallback(async ({ search = '', category = 'All', status = 'All' } = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category !== 'All') params.set('category', category);
      if (status !== 'All') params.set('status', status);
      const data = await apiRequest(`/blogs/mine?${params.toString()}`);
      setBlogs(data.blogs || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOtherBlogs = useCallback(async ({ search = '', category = 'All', excludeMine = false } = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category !== 'All') params.set('category', category);
      if (excludeMine) params.set('excludeMine', 'true');
      const data = await apiRequest(`/blogs/others?${params.toString()}`);
      setBlogs(data.blogs || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createBlog = useCallback(async (payload) => {
    const data = await apiRequest('/blogs', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return data;
  }, []);

  const updateBlog = useCallback(async (blogId, payload) => {
    const data = await apiRequest(`/blogs/${blogId}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    setBlogs((prev) => prev.map((b) => (b._id === blogId ? data.blog : b)));
    setRecentlyUpdatedId(blogId);
    setTimeout(() => setRecentlyUpdatedId(null), 1600);
    return data;
  }, []);

  const deleteBlog = useCallback(async (blogId) => {
    setDeletingId(blogId);
    // Allow ember dissolve animation to play before removing from state
    await new Promise((resolve) => setTimeout(resolve, 520));
    const data = await apiRequest(`/blogs/${blogId}`, {
      method: 'DELETE'
    });
    setBlogs((prev) => prev.filter((b) => b._id !== blogId));
    setDeletingId(null);
    return data;
  }, []);

  return {
    blogs,
    setBlogs,
    loading,
    error,
    recentlyUpdatedId,
    deletingId,
    fetchMyBlogs,
    fetchOtherBlogs,
    createBlog,
    updateBlog,
    deleteBlog
  };
}

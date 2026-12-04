import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Bookmark,
  Clock,
  Calendar,
  UserCheck,
  Heading2,
  Bold,
  Italic,
  Quote,
  List,
  Code2,
  Minus,
  Eye,
  Trophy,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useBlogs } from '../hooks/useBlogs';
import { useLiveClock } from '../hooks/useLiveClock';
import { BLOG_CATEGORIES, calculateMetrics } from '../utils/formatters';
import { fireChampionshipConfetti } from '../utils/effects';
import RichContentRenderer from '../components/RichContentRenderer';

export default function BlogStudioPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { createBlog } = useBlogs();
  const { formatted: liveTimestamp } = useLiveClock();
  const navigate = useNavigate();

  const contentRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    content: '',
    writtenBy: user?.fullName || user?.username || '',
    category: 'Editorial'
  });

  const [isTypingGlow, setIsTypingGlow] = useState(false);
  const [draftPulse, setDraftPulse] = useState(false);
  const [publishCelebration, setPublishCelebration] = useState(false);
  const [submittingMode, setSubmittingMode] = useState(null); // 'published' | 'draft' | null
  const [error, setError] = useState('');

  const { words, chars, readTimeMinutes } = calculateMetrics(form.content);
  const readinessPct = Math.min(100, Math.round((words / 60) * 100));

  const triggerTypingGlow = () => {
    setIsTypingGlow(true);
    clearTimeout(window.__studioGlowTimer);
    window.__studioGlowTimer = setTimeout(() => setIsTypingGlow(false), 900);
  };

  const insertSnippet = (before, after = '', placeholder = 'text') => {
    const textarea = contentRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = form.content.slice(start, end) || placeholder;
    const updated =
      form.content.slice(0, start) + before + selected + after + form.content.slice(end);

    setForm((prev) => ({ ...prev, content: updated }));
    triggerTypingGlow();

    requestAnimationFrame(() => {
      textarea.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      textarea.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const handleSubmit = async (statusMode) => {
    setError('');
    if (form.title.trim().length < 3) {
      setError('Please enter a compelling title (at least 3 characters).');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Please enter a summary description (at least 10 characters).');
      return;
    }
    if (form.content.trim().length < 20) {
      setError('Your story content needs at least 20 characters.');
      return;
    }

    setSubmittingMode(statusMode);
    try {
      await createBlog({
        ...form,
        status: statusMode
      });

      if (statusMode === 'published') {
        fireChampionshipConfetti();
        setPublishCelebration(true);
        showToast('Championship Story Published!', 'gold');
        setTimeout(() => {
          setPublishCelebration(false);
          navigate('/dashboard');
        }, 1650);
      } else {
        setDraftPulse(true);
        showToast('Draft sealed in your locker!', 'info');
        setTimeout(() => {
          setDraftPulse(false);
          navigate('/dashboard');
        }, 950);
      }
    } catch (err) {
      setError(err.message || 'Could not save blog.');
      setSubmittingMode(null);
    }
  };

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Publish Stadium Floodlight Celebration Overlay */}
      {publishCelebration && (
        <div className="publish-floodlight-overlay">
          <div className="publish-crest-burst">
            <div
              style={{
                width: 72,
                height: 72,
                margin: '0 auto 16px',
                borderRadius: 20,
                background: 'linear-gradient(135deg, #D1AB3E, #FFE285)',
                color: '#05163A',
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 10px 30px rgba(242, 201, 76, 0.5)'
              }}
            >
              <Trophy size={36} />
            </div>
            <span className="badge badge-gold" style={{ marginBottom: 10 }}>
              Live Under the Floodlights
            </span>
            <h2 className="font-display" style={{ fontSize: '2rem', marginBottom: 8 }}>
              Story Published!
            </h2>
            <p style={{ color: '#D6E4FF', margin: 0 }}>
              Redirecting you to My Dashboard...
            </p>
          </div>
        </div>
      )}

      {/* Studio Header Banner */}
      <section
        className="mi-glass-card"
        style={{
          padding: '24px 28px',
          background:
            'linear-gradient(120deg, rgba(0, 75, 160, 0.72), rgba(7, 29, 73, 0.88) 60%, rgba(209, 171, 62, 0.22))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          flexWrap: 'wrap'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Sparkles size={18} color="#FFE285" />
            <span className="badge badge-gold">Paltan Ink Studio</span>
          </div>
          <h1 className="font-display" style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.1rem)' }}>
            Craft Your Championship Story
          </h1>
          <p style={{ margin: '6px 0 0', color: '#B8D0FA', fontSize: '0.94rem' }}>
            Write in the live dual-pane Blue &amp; Gold editorial deck with real-time broadcast preview.
          </p>
        </div>

        {/* Live Auto-Generated Date & Time Plate */}
        <div
          style={{
            padding: '12px 18px',
            borderRadius: 14,
            background: 'rgba(4, 18, 50, 0.78)',
            border: '1px solid rgba(242, 201, 76, 0.42)',
            display: 'flex',
            flexDirection: 'column',
            gap: 4
          }}
        >
          <span style={{ fontSize: '0.73rem', color: '#F2C94C', fontWeight: 700, letterSpacing: '0.06em' }}>
            AUTO TIMESTAMP
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              color: '#FFF5D6',
              fontWeight: 600,
              fontSize: '0.92rem'
            }}
          >
            <Calendar size={15} color="#58A6FF" /> {liveTimestamp}
          </span>
        </div>
      </section>

      {error && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: 'rgba(173, 35, 68, 0.28)',
            border: '1px solid #FF6B81',
            color: '#FFD5DC',
            fontSize: '0.92rem'
          }}
        >
          {error}
        </div>
      )}

      {/* Dual-Pane Studio */}
      <div className="studio-split">
        {/* Left: Interactive Composer */}
        <div
          className={`mi-glass-card ${isTypingGlow ? 'studio-active-glow' : ''} ${
            draftPulse ? 'draft-ink-pulse' : ''
          }`}
          style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 18 }}
        >
          {/* Category Selector Pills */}
          <div className="field-group">
            <span className="field-label">Story Beat / Category</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {BLOG_CATEGORIES.map((cat) => {
                const active = form.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, category: cat }))}
                    className={`btn btn-sm ${active ? 'btn-gold' : 'btn-outline-gold'}`}
                    style={{ borderRadius: 999 }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="blog-title">
              <span>Headline Title</span>
              <span style={{ color: '#8EB0EA', fontWeight: 500 }}>{form.title.length}/160</span>
            </label>
            <input
              id="blog-title"
              className="mi-input"
              style={{ fontSize: '1.08rem', fontWeight: 600 }}
              placeholder="e.g. Under the Wankhede Lights: Why Mindset Wins Finals"
              value={form.title}
              maxLength={160}
              onChange={(e) => {
                setForm((p) => ({ ...p, title: e.target.value }));
                triggerTypingGlow();
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="blog-writtenby">
                Written By
              </label>
              <div style={{ position: 'relative' }}>
                <UserCheck
                  size={16}
                  color="#F2C94C"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="blog-writtenby"
                  className="mi-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Author display name"
                  value={form.writtenBy}
                  maxLength={80}
                  onChange={(e) => setForm((p) => ({ ...p, writtenBy: e.target.value }))}
                />
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">Ink Readiness</span>
              <div
                style={{
                  height: 45,
                  borderRadius: 12,
                  background: 'var(--surface-input)',
                  border: '1.5px solid var(--border-blue)',
                  padding: '0 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10
                }}
              >
                <div
                  style={{
                    flex: 1,
                    height: 8,
                    borderRadius: 999,
                    background: 'rgba(64, 134, 244, 0.25)',
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      width: `${readinessPct}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #2484FF, #F2C94C)',
                      transition: 'width 0.3s ease'
                    }}
                  />
                </div>
                <span style={{ fontSize: '0.82rem', color: '#FFE285', fontWeight: 700 }}>
                  {words}w
                </span>
              </div>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="blog-description">
              <span>Short Description / Deck</span>
              <span style={{ color: '#8EB0EA', fontWeight: 500 }}>
                {form.description.length}/400
              </span>
            </label>
            <textarea
              id="blog-description"
              className="mi-textarea"
              rows={2}
              maxLength={400}
              placeholder="A crisp two-line hook that draws readers into your perspective..."
              value={form.description}
              onChange={(e) => {
                setForm((p) => ({ ...p, description: e.target.value }));
                triggerTypingGlow();
              }}
            />
          </div>

          {/* Formatting Toolbar + Content */}
          <div className="field-group">
            <div className="field-label">
              <span>Story Content</span>
              <span style={{ color: '#8EB0EA', fontWeight: 500 }}>
                {chars} chars · ~{readTimeMinutes} min read
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                padding: '8px 10px',
                borderRadius: '12px 12px 0 0',
                background: 'rgba(0, 75, 160, 0.35)',
                border: '1.5px solid var(--border-blue)',
                borderBottom: 'none'
              }}
            >
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                title="Section Heading"
                onClick={() => insertSnippet('\n## ', '\n', 'Section Heading')}
              >
                <Heading2 size={14} /> Heading
              </button>
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                title="Bold"
                onClick={() => insertSnippet('**', '**', 'bold insight')}
              >
                <Bold size={14} />
              </button>
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                title="Italic"
                onClick={() => insertSnippet('*', '*', 'emphasis')}
              >
                <Italic size={14} />
              </button>
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                title="Pull Quote"
                onClick={() => insertSnippet('\n> ', '\n', 'Memorable quote from the arena')}
              >
                <Quote size={14} /> Quote
              </button>
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                title="Bullet Item"
                onClick={() => insertSnippet('\n- ', '', 'Key takeaway')}
              >
                <List size={14} /> List
              </button>
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                title="Inline Code"
                onClick={() => insertSnippet('`', '`', 'highlight')}
              >
                <Code2 size={14} />
              </button>
              <button
                type="button"
                className="btn btn-outline-gold btn-sm"
                title="Gold Divider"
                onClick={() => insertSnippet('\n---\n', '', '')}
              >
                <Minus size={14} /> Divider
              </button>
            </div>

            <textarea
              ref={contentRef}
              id="blog-content"
              className="mi-textarea"
              rows={11}
              style={{ borderRadius: '0 0 12px 12px' }}
              placeholder="Pour your thoughts onto the pitch... Use the toolbar above for Headings, Quotes, Bold, Lists, and Gold Dividers."
              value={form.content}
              onChange={(e) => {
                setForm((p) => ({ ...p, content: e.target.value }));
                triggerTypingGlow();
              }}
            />
          </div>

          {/* Action Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              paddingTop: 6
            }}
          >
            <button
              type="button"
              disabled={Boolean(submittingMode)}
              onClick={() => handleSubmit('draft')}
              className="btn btn-outline-gold"
            >
              {submittingMode === 'draft' ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <Bookmark size={16} />
              )}
              {submittingMode === 'draft' ? 'Sealing Draft...' : 'Save as Draft'}
            </button>

            <button
              type="button"
              disabled={Boolean(submittingMode)}
              onClick={() => handleSubmit('published')}
              className="btn btn-gold btn-shimmer"
              style={{ padding: '12px 26px', fontSize: '0.98rem' }}
            >
              {submittingMode === 'published' ? (
                <Loader2 size={17} className="spin" />
              ) : (
                <Send size={17} />
              )}
              {submittingMode === 'published' ? 'Publishing...' : 'Ignite & Publish Blog'}
            </button>
          </div>
        </div>

        {/* Right: Live Broadcast Preview Card */}
        <aside
          className="mi-glass-card"
          style={{
            padding: 26,
            position: 'sticky',
            top: 90,
            background:
              'linear-gradient(160deg, rgba(10, 42, 108, 0.88), rgba(4, 18, 50, 0.92))'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
              paddingBottom: 12,
              borderBottom: '1px solid rgba(242, 201, 76, 0.25)'
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                color: '#F2C94C',
                fontWeight: 700,
                fontSize: '0.84rem',
                letterSpacing: '0.05em'
              }}
            >
              <Eye size={16} /> LIVE BROADCAST PREVIEW
            </span>
            <span className="badge badge-gold">{form.category}</span>
          </div>

          <h2
            className="font-editorial"
            style={{
              fontSize: '1.55rem',
              lineHeight: 1.28,
              color: form.title ? '#FFF5D6' : 'rgba(255, 245, 214, 0.4)',
              marginBottom: 10
            }}
          >
            {form.title || 'Your Headline Will Shine Here'}
          </h2>

          <p
            style={{
              color: form.description ? '#B8D0FA' : 'rgba(184, 208, 250, 0.42)',
              fontSize: '0.95rem',
              lineHeight: 1.58,
              margin: '0 0 16px'
            }}
          >
            {form.description ||
              'Your story deck / summary appears here to hook readers across the arena.'}
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              padding: '10px 14px',
              borderRadius: 12,
              background: 'rgba(0, 75, 160, 0.32)',
              border: '1px solid rgba(88, 166, 255, 0.28)',
              marginBottom: 18,
              fontSize: '0.82rem',
              color: '#D6E4FF'
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#FFE285', fontWeight: 700 }}>
              <UserCheck size={14} /> {form.writtenBy || user?.fullName || 'Author'}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Calendar size={13} color="#58A6FF" /> {liveTimestamp}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Clock size={13} color="#58A6FF" /> {readTimeMinutes} min read
            </span>
          </div>

          <div
            style={{
              minHeight: 210,
              maxHeight: 420,
              overflowY: 'auto',
              padding: 16,
              borderRadius: 14,
              background: 'rgba(3, 16, 43, 0.72)',
              border: '1px solid rgba(64, 134, 244, 0.24)'
            }}
          >
            {form.content.trim() ? (
              <RichContentRenderer content={form.content} />
            ) : (
              <p style={{ color: 'rgba(142, 176, 234, 0.5)', fontStyle: 'italic', margin: 0 }}>
                Start typing in the Studio to see live headings, quotes, highlights, and golden
                dividers render here...
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

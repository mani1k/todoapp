import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 10000 });
const initialForm = { title: '', author: '', summary: '', content: '', tags: '' };
const currentUser = 'Manik';

const sampleBlogsFallback = [
  {
    _id: 'sample-1',
    title: 'Launch day lessons from a design-first blog',
    author: 'Manik',
    summary: 'How to ship a blog manager with a polished UI and seamless content workflow.',
    content:
      'Start with strong UX, keep your content model simple, and make search really fast. This blog manager was built to help writers publish with confidence while keeping the editor clean and responsive.',
    tags: ['design', 'workflow', 'launch'],
    createdAt: new Date('2026-05-15T10:00:00Z').toISOString(),
    updatedAt: new Date('2026-05-16T08:30:00Z').toISOString()
  },
  {
    _id: 'sample-2',
    title: 'Why glassmorphism feels modern in dashboards',
    author: 'Aarav',
    summary: 'A quick review of why soft blur panels and floating cards improve attention and readability.',
    content:
      'Glassmorphism adds depth without overwhelming content. By keeping controls transparent and using subtle gradients, a dashboard can feel modern while still staying easy to use.',
    tags: ['UI', 'design', 'frontend'],
    createdAt: new Date('2026-05-12T13:15:00Z').toISOString(),
    updatedAt: new Date('2026-05-14T09:55:00Z').toISOString()
  },
  {
    _id: 'sample-3',
    title: 'Best practices for blog tags and summaries',
    author: 'Manik',
    summary: 'Create searchable content by using focused summaries and tag groups that readers can filter easily.',
    content:
      'A great summary tells the reader what to expect in two lines. Tags should be short, meaningful, and consistent so they help search filters and make the post easier to discover.',
    tags: ['content', 'SEO', 'blogging'],
    createdAt: new Date('2026-05-10T16:20:00Z').toISOString(),
    updatedAt: new Date('2026-05-13T11:05:00Z').toISOString()
  },
  {
    _id: 'sample-4',
    title: 'Managing posts with a React + MongoDB stack',
    author: 'Rahul',
    summary: 'Build a full-stack blog app that stores posts securely and updates instantly as you edit.',
    content:
      'Using React for the front end and MongoDB for persistence allows developers to deliver a responsive editor with reliable backend storage. This architecture is ideal for fast prototyping and production-ready apps.',
    tags: ['React', 'MongoDB', 'full-stack'],
    createdAt: new Date('2026-05-08T08:40:00Z').toISOString(),
    updatedAt: new Date('2026-05-09T15:10:00Z').toISOString()
  },
  {
    _id: 'sample-5',
    title: 'How to keep your blog editor responsive',
    author: 'Sanya',
    summary: 'Design a clean editor layout that works on mobile and desktop without hiding important controls.',
    content:
      'Responsive layouts should preserve important actions like save, edit, and delete. Keep form fields stacked on mobile and use sticky headers so users can publish without scrolling too much.',
    tags: ['responsive', 'mobile', 'UX'],
    createdAt: new Date('2026-05-06T12:00:00Z').toISOString(),
    updatedAt: new Date('2026-05-07T18:45:00Z').toISOString()
  },
  {
    _id: 'sample-6',
    title: 'Content workflow for small teams',
    author: 'Manik',
    summary: 'Coordinate creation, editing, and publishing using a simple dashboard and shared data model.',
    content:
      'A shared blog dashboard helps teams keep track of drafts, updates, and tags. The key is to keep actions intuitive and feedback clear so everyone understands the current state of each post.',
    tags: ['team', 'workflow', 'project'],
    createdAt: new Date('2026-05-04T09:30:00Z').toISOString(),
    updatedAt: new Date('2026-05-05T14:20:00Z').toISOString()
  }
];

const features = [
  {
    title: 'Smart content management',
    description: 'Create, update, and delete posts with intuitive controls and instant search.'
  },
  {
    title: 'Glassmorphism interface',
    description: 'Modern translucent panels, gradient backgrounds, and clean responsive layouts.'
  },
  {
    title: 'SEO-ready structure',
    description: 'Optimized sections, meta tags, and accessible headings for better discoverability.'
  },
  {
    title: 'MongoDB persistence',
    description: 'Reliable backend storage through Express API and MongoDB integration.'
  }
];

const steps = [
  {
    title: 'Create your post',
    detail: 'Add title, author, summary, content, and tags in a smooth blog editor.'
  },
  {
    title: 'Review & refine',
    detail: 'Search posts instantly, edit content, and update metadata in one dashboard.'
  },
  {
    title: 'Publish with confidence',
    detail: 'Delete or update content quickly while the site stays responsive and polished.'
  }
];

function formatDate(value) {
  return new Date(value).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ message: '', type: '' });
  const [openPanel, setOpenPanel] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);
  const [query, setQuery] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, visible: true });

  const filteredBlogs = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return blogs;
    return blogs.filter((blog) => {
      return [blog.title, blog.author, blog.summary, blog.tags.join(' ')].some((value) =>
        value.toLowerCase().includes(term)
      );
    });
  }, [blogs, query]);

  const loadBlogs = async () => {
    try {
      setLoading(true);
      const response = await api.get('/blogs');
      const fallbackHeader = response.headers['x-db-status'];
      const isFallback = fallbackHeader === 'fallback';
      setDbConnected(!isFallback);
      setBlogs(response.data.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
    } catch (error) {
      setStatus({
        message: 'Unable to load blogs from the database. Request failed with status code 500',
        type: 'error'
      });
      setDbConnected(false);
      setBlogs(sampleBlogsFallback);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  useEffect(() => {
    document.body.style.cursor = 'none';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Title is required.';
    if (!form.author.trim()) nextErrors.author = 'Author is required.';
    if (!form.summary.trim()) nextErrors.summary = 'Summary is required.';
    if (form.summary.trim().length > 300) nextErrors.summary = 'Summary should be under 300 characters.';
    if (!form.content.trim()) nextErrors.content = 'Content is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditing(null);
    setErrors({});
  };

  const openCreatePanel = () => {
    resetForm();
    setOpenPanel(true);
    setStatus({ message: '', type: '' });
  };

  const handleEdit = (blog) => {
    if (blog.author !== currentUser) {
      setStatus({ message: 'You can only edit your own blogs.', type: 'error' });
      return;
    }
    setEditing(blog);
    setForm({
      title: blog.title,
      author: blog.author,
      summary: blog.summary,
      content: blog.content,
      tags: blog.tags.join(', ')
    });
    setOpenPanel(true);
    setStatus({ message: '', type: '' });
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/blogs/${id}`);
      setBlogs((current) => current.filter((blog) => blog._id !== id));
      setStatus({ message: 'Blog deleted successfully.', type: 'success' });
      setConfirmId(null);
    } catch (error) {
      setStatus({ message: 'Could not delete the blog. Try again later.', type: 'error' });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      author: form.author.trim(),
      summary: form.summary.trim(),
      content: form.content.trim(),
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
    };

    try {
      setLoading(true);
      if (editing) {
        const response = await api.put(`/blogs/${editing._id}`, payload);
        setBlogs((current) => current.map((blog) => (blog._id === editing._id ? response.data : blog)));
        setStatus({ message: 'Blog updated successfully.', type: 'success' });
      } else {
        const response = await api.post('/blogs', payload);
        setBlogs((current) => [response.data, ...current]);
        setStatus({ message: 'Blog created successfully.', type: 'success' });
      }
      resetForm();
      setOpenPanel(false);
    } catch (error) {
      const message =
        error?.response?.data?.error ||
        error?.message ||
        'Unable to save blog. Check input and try again.';
      setStatus({ message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleMouseMove = (event) => {
    setCursor({ x: event.clientX, y: event.clientY, visible: true });
  };

  const handleMouseLeave = () => {
    setCursor((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div className="page-shell" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
      <div className={`custom-cursor ${cursor.visible ? 'visible' : ''}`} style={{ left: cursor.x, top: cursor.y }} />
      <div className={`cursor-ring ${cursor.visible ? 'visible' : ''}`} style={{ left: cursor.x, top: cursor.y }} />

      <header className="top-nav">
        <a className="brand" href="#home">
          BlogFlow
        </a>
        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#blogs">Blogs</a>
        </nav>
        <button className="button button-primary" onClick={openCreatePanel}>
          New blog
        </button>
      </header>

      <section className="hero-section" id="home">
        <div className="hero-copy">
          <span className="eyebrow">Responsive Blog Manager</span>
          <h1>Design, publish, and grow your blog with an advanced dashboard.</h1>
          <p className="subtitle">
            Glassmorphism UX, intuitive CRUD controls, and mobile-first responsiveness for modern content workflows.
          </p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={openCreatePanel}>
              Start writing
            </button>
            <a className="button button-secondary" href="#how-it-works">
              How it works
            </a>
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-card">
            <h3>Live dashboard</h3>
            <p>Search and filter blogs instantly with a polished content feed.</p>
          </div>
          <div className="hero-grid-panel">
            <div>
              <strong>{blogs.length}</strong>
              <span>Published posts</span>
            </div>
            <div>
              <strong>{filteredBlogs.length}</strong>
              <span>Search results</span>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-section" id="features">
        <div className="section-header">
          <span className="eyebrow">Features</span>
          <h2>Everything you need to manage a blog with confidence.</h2>
        </div>
        <div className="feature-grid">
          {features.map((item) => (
            <article key={item.title} className="feature-card">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-header">
          <span className="eyebrow">How it works</span>
          <h2>Build, refine, and publish posts in three simple steps.</h2>
        </div>
        <div className="steps-grid">
          {steps.map((step, index) => (
            <article key={step.title} className="step-card">
              <span className="step-number">0{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="blogs-section" id="blogs">
        <div className="section-header row-space">
          <div>
            <span className="eyebrow">Blog feed</span>
            <h2>View all posts and manage them from one place.</h2>
          </div>
          <button className="button button-secondary" onClick={loadBlogs} disabled={loading}>
            Refresh
          </button>
        </div>

        <div className="search-block">
          <input
            className="search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search blogs by title, author, or tags"
          />
        </div>

        {status.message && (
          <div className={`banner ${status.type === 'success' ? 'banner-success' : 'banner-error'}`}>
            {status.message}
            <button className="button button-link" onClick={() => setStatus({ message: '', type: '' })}>
              Dismiss
            </button>
          </div>
        )}

        <div className="content-grid">
          <main className="blog-list">
            {loading && <div className="empty-state">Loading blogs…</div>}
            {!loading && filteredBlogs.length === 0 && (
              <div className="empty-state">
                <p>No blogs found yet.</p>
                <span>Tap “New blog” to add your first post.</span>
              </div>
            )}
            {filteredBlogs.map((blog) => (
              <article key={blog._id} className="blog-card">
                <div className="card-header">
                  <div>
                    <span className="tag">{blog.tags[0] || 'General'}</span>
                    <h3>{blog.title}</h3>
                  </div>
                  <div className="card-meta">
                    <span>{blog.author}</span>
                    <time>{formatDate(blog.updatedAt || blog.createdAt)}</time>
                  </div>
                </div>
                <p>{blog.summary}</p>
                <div className="tag-list">
                  {blog.tags.map((tag) => (
                    <span key={`${blog._id}-${tag}`} className="pill">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="card-actions">
                  <button
                    className="button button-secondary"
                    onClick={() => handleEdit(blog)}
                    disabled={blog.author !== currentUser}
                  >
                    Edit
                  </button>
                  <button
                    className="button button-danger"
                    onClick={() => setConfirmId(blog._id)}
                    disabled={blog.author !== currentUser}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </main>

          <aside className="support-panel">
            <div className="info-panel">
              <h2>Quick tips</h2>
              <ul>
                <li>Use concise summaries to improve readability</li>
                <li>Add comma-separated tags for better search</li>
                <li>Edit or delete posts directly from the dashboard</li>
                <li>Backend errors appear as helpful alerts</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {openPanel && (
        <div className="modal-backdrop" onClick={() => setOpenPanel(false)}>
          <div className="modal-panel" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{editing ? 'Edit blog post' : 'Create new blog'}</h2>
                <p>Write quality content and preview your post metadata before publishing.</p>
              </div>
              <button className="button button-link" onClick={() => setOpenPanel(false)}>
                Close
              </button>
            </div>
            <form className="form-grid" onSubmit={handleSubmit}>
              <label>
                Title
                <input
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Enter a post title"
                />
                {errors.title && <span className="field-error">{errors.title}</span>}
              </label>

              <label>
                Author
                <input
                  value={form.author}
                  onChange={(event) => setForm({ ...form, author: event.target.value })}
                  placeholder="Author name"
                />
                {errors.author && <span className="field-error">{errors.author}</span>}
              </label>

              <label>
                Summary
                <textarea
                  value={form.summary}
                  onChange={(event) => setForm({ ...form, summary: event.target.value })}
                  placeholder="Short summary for the blog card"
                  rows="3"
                />
                {errors.summary && <span className="field-error">{errors.summary}</span>}
              </label>

              <label className="full-width">
                Content
                <textarea
                  value={form.content}
                  onChange={(event) => setForm({ ...form, content: event.target.value })}
                  placeholder="Write the full post content here"
                  rows="7"
                />
                {errors.content && <span className="field-error">{errors.content}</span>}
              </label>

              <label className="full-width">
                Tags
                <input
                  value={form.tags}
                  onChange={(event) => setForm({ ...form, tags: event.target.value })}
                  placeholder="Tags separated by commas"
                />
                <span className="hint">Example: design, product, roadmap</span>
              </label>

              <div className="form-actions full-width">
                <button type="submit" className="button button-primary" disabled={loading}>
                  {editing ? 'Save changes' : 'Publish blog'}
                </button>
                <button type="button" className="button button-secondary" onClick={() => setOpenPanel(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmId && (
        <div className="modal-backdrop" onClick={() => setConfirmId(null)}>
          <div className="confirm-panel" onClick={(event) => event.stopPropagation()}>
            <h3>Confirm deletion</h3>
            <p>Are you sure you want to permanently delete this blog post?</p>
            <div className="form-actions">
              <button className="button button-danger" onClick={() => handleDelete(confirmId)}>
                Delete
              </button>
              <button className="button button-secondary" onClick={() => setConfirmId(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

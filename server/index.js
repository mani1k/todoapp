import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import Blog from './models/Blog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
app.use(cors());
app.use(express.json());

const mongoUrl =
  process.env.MONGODB_URI ||
  'mongodb://127.0.0.1:27017/blog-manager';

mongoose.set('strictQuery', true);

const sampleFallbackBlogs = [
  {
    _id: new mongoose.Types.ObjectId().toString(),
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
    _id: new mongoose.Types.ObjectId().toString(),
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
    _id: new mongoose.Types.ObjectId().toString(),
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
    _id: new mongoose.Types.ObjectId().toString(),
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
    _id: new mongoose.Types.ObjectId().toString(),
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
    _id: new mongoose.Types.ObjectId().toString(),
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

let fallbackBlogs = [...sampleFallbackBlogs];
let dbReady = false;

const startServer = async () => {
  const port = process.env.PORT || 5001;
  const host = process.env.HOST || '127.0.0.1';
  const server = app.listen(port, host, () => {
    console.log(`Blog API running on http://${host}:${port}`);
  });

  server.on('error', (error) => {
    console.error('Server failed to start:', error.message);
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Kill the existing process or set PORT to a free port.`);
    }
  });

  try {
    await mongoose.connect(mongoUrl);
    dbReady = true;
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message, error);
    dbReady = false;
  }
};

startServer();

const sendJson = (res, data, fallback = false) => {
  if (fallback) {
    res.set('X-DB-STATUS', 'fallback');
  }
  return res.json(data);
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const validateBlog = (payload) => {
  const { title, author, summary, content } = payload;
  if (!title || !author || !summary || !content) {
    return 'Title, author, summary, and content are required.';
  }
  if (summary.length > 300) {
    return 'Summary must be 300 characters or less.';
  }
  return null;
};

app.get('/api/blogs', asyncHandler(async (req, res) => {
  if (dbReady) {
    const blogs = await Blog.find({}).sort({ updatedAt: -1 });
    return sendJson(res, blogs, false);
  }
  return sendJson(
    res,
    fallbackBlogs.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
    true
  );
}));

app.post('/api/blogs', asyncHandler(async (req, res) => {
  const validationError = validateBlog(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  if (!dbReady) {
    const newBlog = {
      _id: new mongoose.Types.ObjectId().toString(),
      title: req.body.title,
      author: req.body.author,
      summary: req.body.summary,
      content: req.body.content,
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    fallbackBlogs = [newBlog, ...fallbackBlogs];
    return sendJson(res.status(201), newBlog, true);
  }

  const blog = new Blog({
    title: req.body.title,
    author: req.body.author,
    summary: req.body.summary,
    content: req.body.content,
    tags: Array.isArray(req.body.tags) ? req.body.tags : []
  });

  await blog.save();
  res.status(201).json(blog);
}));

app.put('/api/blogs/:id', asyncHandler(async (req, res) => {
  const validationError = validateBlog(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  if (!dbReady) {
    const index = fallbackBlogs.findIndex((blog) => blog._id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Blog not found.' });

    fallbackBlogs[index] = {
      ...fallbackBlogs[index],
      title: req.body.title,
      author: req.body.author,
      summary: req.body.summary,
      content: req.body.content,
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
      updatedAt: new Date().toISOString()
    };
    return sendJson(res, fallbackBlogs[index], true);
  }

  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).json({ error: 'Blog not found.' });

  blog.title = req.body.title;
  blog.author = req.body.author;
  blog.summary = req.body.summary;
  blog.content = req.body.content;
  blog.tags = Array.isArray(req.body.tags) ? req.body.tags : [];

  await blog.save();
  res.json(blog);
}));

app.delete('/api/blogs/:id', asyncHandler(async (req, res) => {
  if (!dbReady) {
    const index = fallbackBlogs.findIndex((blog) => blog._id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Blog not found.' });

    fallbackBlogs.splice(index, 1);
    return res.status(204).end();
  }

  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).json({ error: 'Blog not found.' });

  await Blog.deleteOne({ _id: req.params.id });
  return res.status(204).end();
}));

app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Server error. Please try again later.' });
});

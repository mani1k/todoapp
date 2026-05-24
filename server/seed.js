import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Blog from './models/Blog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const defaultMongoUrl =
  process.env.MONGODB_URI ||
  'mongodb://127.0.0.1:27017/blog-manager';

const sampleBlogs = [
  {
    title: 'Launch day lessons from a design-first blog',
    author: 'Manik Gupta',
    summary: 'How to ship a blog manager with a polished UI and seamless content workflow.',
    content:
      'Start with strong UX, keep your content model simple, and make search really fast. This blog manager was built to help writers publish with confidence while keeping the editor clean and responsive.',
    tags: ['design', 'workflow', 'launch']
  },
  {
    title: 'Why glassmorphism feels modern in dashboards',
    author: 'Aarav',
    summary: 'A quick review of why soft blur panels and floating cards improve attention and readability.',
    content:
      'Glassmorphism adds depth without overwhelming content. By keeping controls transparent and using subtle gradients, a dashboard can feel modern while still staying easy to use.',
    tags: ['UI', 'design', 'frontend']
  },
  {
    title: 'Best practices for blog tags and summaries',
    author: 'Neha Sharma',
    summary: 'Create searchable content by using focused summaries and tag groups that readers can filter easily.',
    content:
      'A great summary tells the reader what to expect in two lines. Tags should be short, meaningful, and consistent so they help search filters and make the post easier to discover.',
    tags: ['content', 'SEO', 'blogging']
  },
  {
    title: 'Managing posts with a React + MongoDB stack',
    author: 'Rahul Verma',
    summary: 'Build a full-stack blog app that stores posts securely and updates instantly as you edit.',
    content:
      'Using React for the front end and MongoDB for persistence allows developers to deliver a responsive editor with reliable backend storage. This architecture is ideal for fast prototyping and production-ready apps.',
    tags: ['React', 'MongoDB', 'full-stack']
  },
  {
    title: 'How to keep your blog editor responsive',
    author: 'Sanya',
    summary: 'Design a clean editor layout that works on mobile and desktop without hiding important controls.',
    content:
      'Responsive layouts should preserve important actions like save, edit, and delete. Keep form fields stacked on mobile and use sticky headers so users can publish without scrolling too much.',
    tags: ['responsive', 'mobile', 'UX']
  },
  {
    title: 'Content workflow for small teams',
    author: 'Ishan',
    summary: 'Coordinate creation, editing, and publishing using a simple dashboard and shared data model.',
    content:
      'A shared blog dashboard helps teams keep track of drafts, updates, and tags. The key is to keep actions intuitive and feedback clear so everyone understands the current state of each post.',
    tags: ['team', 'workflow', 'project']
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(defaultMongoUrl);
    console.log('Connected to MongoDB for seeding.');

    const existingCount = await Blog.countDocuments();
    if (existingCount === 0) {
      await Blog.insertMany(sampleBlogs);
      console.log(`Inserted ${sampleBlogs.length} sample blogs.`);
    } else {
      console.log(`Database already has ${existingCount} blog(s). No new sample data inserted.`);
    }
  } catch (error) {
    console.error('Seeding failed:', error.message, error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seedDatabase();

// Seeds the database with a couple of demo users and posts so the app
// can be tested immediately after setup.
// Run with: npm run seed

require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Post = require('./models/Post');
const Comment = require('./models/Comment');
const mongoose = require('mongoose');

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await User.deleteMany();
  await Post.deleteMany();
  await Comment.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  console.log('Creating demo users...');
  const alice = await User.create({
    username: 'alice',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: passwordHash,
    bio: 'Just a demo account exploring the platform 🌱',
  });

  const bob = await User.create({
    username: 'bob',
    name: 'Bob Smith',
    email: 'bob@example.com',
    password: passwordHash,
    bio: 'Coffee, code, and cats ☕💻🐱',
  });

  // Alice follows Bob
  alice.following.push(bob._id);
  bob.followers.push(alice._id);
  await alice.save();
  await bob.save();

  console.log('Creating demo posts...');
  const post1 = await Post.create({
    user: bob._id,
    content: 'Hello world! This is my first post on Mini Social 🎉',
  });

  const post2 = await Post.create({
    user: alice._id,
    content: 'Excited to try out this mini social media app!',
  });

  await Comment.create({
    post: post1._id,
    user: alice._id,
    content: 'Welcome, Bob!',
  });

  console.log('✅ Seed complete!');
  console.log('----------------------------------------');
  console.log('Test credentials:');
  console.log('  Email: alice@example.com | Password: password123');
  console.log('  Email: bob@example.com   | Password: password123');
  console.log('----------------------------------------');

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

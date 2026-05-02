require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Activity = require('./models/Activity');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Project.deleteMany({});
  await Task.deleteMany({});
  await Activity.deleteMany({});

  console.log('🗑️  Cleared existing data');

  // Create users
  const admin = await User.create({
    name: 'Alex Johnson',
    email: 'admin@taskflow.com',
    password: 'password123',
    role: 'admin',
    bio: 'Project Lead & Admin — keeping the team on track.',
  });

  const member1 = await User.create({
    name: 'Sarah Chen',
    email: 'member@taskflow.com',
    password: 'password123',
    role: 'member',
    bio: 'Frontend Developer specializing in React.',
  });

  const member2 = await User.create({
    name: 'David Kumar',
    email: 'david@taskflow.com',
    password: 'password123',
    role: 'member',
    bio: 'Backend Developer & API specialist.',
  });

  console.log('👥 Created users');

  // Create projects
  const project1 = await Project.create({
    title: 'TaskFlow Web App',
    description: 'Building the main web application with React and Node.js. Focus on performance and user experience.',
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    status: 'active',
    members: [member1._id, member2._id],
    createdBy: admin._id,
    color: '#6366f1',
    tags: ['frontend', 'backend', 'priority'],
  });

  const project2 = await Project.create({
    title: 'Mobile App MVP',
    description: 'React Native mobile app for iOS and Android. MVP targeting core features.',
    deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    status: 'planning',
    members: [member1._id],
    createdBy: admin._id,
    color: '#8b5cf6',
    tags: ['mobile', 'mvp'],
  });

  const project3 = await Project.create({
    title: 'API Documentation',
    description: 'Comprehensive API documentation using Swagger/OpenAPI for all endpoints.',
    deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    status: 'active',
    members: [member2._id],
    createdBy: admin._id,
    color: '#22c55e',
    tags: ['docs', 'api'],
  });

  console.log('📁 Created projects');

  // Create tasks
  const tasks = await Task.insertMany([
    {
      title: 'Design Authentication Flow',
      description: 'Create wireframes and implement JWT-based auth with login, register, and protected routes.',
      project: project1._id,
      assignedTo: member1._id,
      priority: 'high',
      status: 'completed',
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      title: 'Build Dashboard UI',
      description: 'Implement main dashboard with charts, stats, and activity feed using Recharts.',
      project: project1._id,
      assignedTo: member1._id,
      priority: 'high',
      status: 'in-progress',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      title: 'Setup MongoDB Atlas',
      description: 'Configure MongoDB Atlas cluster, create indexes, and setup connection pooling.',
      project: project1._id,
      assignedTo: member2._id,
      priority: 'high',
      status: 'completed',
      dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      title: 'Implement Task CRUD APIs',
      description: 'Build REST APIs for creating, reading, updating, and deleting tasks with role-based access.',
      project: project1._id,
      assignedTo: member2._id,
      priority: 'high',
      status: 'in-progress',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      title: 'Add Socket.io Real-time',
      description: 'Implement real-time updates for task status changes and notifications.',
      project: project1._id,
      assignedTo: member2._id,
      priority: 'medium',
      status: 'pending',
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      title: 'Mobile App Navigation',
      description: 'Setup React Navigation with bottom tabs and stack navigators.',
      project: project2._id,
      assignedTo: member1._id,
      priority: 'medium',
      status: 'pending',
      dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      title: 'Write API Docs for Auth',
      description: 'Document all authentication endpoints with request/response examples.',
      project: project3._id,
      assignedTo: member2._id,
      priority: 'medium',
      status: 'in-progress',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      title: 'Unit Testing',
      description: 'Write Jest unit tests for all controllers and middleware.',
      project: project1._id,
      assignedTo: null,
      priority: 'low',
      status: 'pending',
      dueDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
  ]);

  // Add sample comments
  tasks[1].comments.push({ text: 'Great progress on the charts! The Recharts integration looks clean.', author: admin._id });
  tasks[1].comments.push({ text: 'I\'ll finish the activity feed section today.', author: member1._id });
  await tasks[1].save();

  tasks[3].comments.push({ text: 'APIs are working. Need to add pagination.', author: member2._id });
  await tasks[3].save();

  console.log('✅ Created tasks with comments');

  // Add notifications
  member1.notifications.push({
    message: 'You were assigned task: "Build Dashboard UI" in project "TaskFlow Web App"',
    type: 'task_assigned',
    link: `/projects/${project1._id}`,
  });
  await member1.save();

  console.log('\n🎉 Database seeded successfully!\n');
  console.log('📋 Demo Credentials:');
  console.log('   Admin  → admin@taskflow.com  / password123');
  console.log('   Member → member@taskflow.com / password123\n');

  process.exit(0);
};

seedData().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});

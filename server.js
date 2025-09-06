// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const app = express();

// --- Ensure uploads dir exists ---
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// --- Middleware ---
app.use(cors()); // allow cross-origin for frontend
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Basic root route ---
app.get('/', (req, res) => {
  res.json({ status: 'SynergySphere Backend', time: new Date().toISOString() });
});

// --- Mount API routes (ensure these route files exist) ---
/*
  Expected files:
  - backend/routes/auth.js
  - backend/routes/projects.js
  - backend/routes/tasks.js
  - backend/routes/users.js
*/
try {
  app.use('/api/auth', require('./routes/auth'));
} catch (e) {
  console.warn('Warning: /api/auth route not mounted (file missing or error).', e.message);
}
try {
  app.use('/api/projects', require('./routes/projects'));
} catch (e) {
  console.warn('Warning: /api/projects route not mounted (file missing or error).', e.message);
}
try {
  app.use('/api/tasks', require('./routes/tasks'));
} catch (e) {
  console.warn('Warning: /api/tasks route not mounted (file missing or error).', e.message);
}
try {
  app.use('/api/users', require('./routes/users'));
} catch (e) {
  console.warn('Warning: /api/users route not mounted (file missing or error).', e.message);
}

// --- Error handler (last middleware) ---
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err && err.stack ? err.stack : err);
  res.status(500).json({ error: err?.message || 'Server error' });
});

// --- Connect to MongoDB then start server ---
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || process.env.DB_URI || '';

async function start() {
  if (!MONGO_URI) {
    console.error('Missing MONGO_URI in .env. Set MONGO_URI to your MongoDB connection string.');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`🚀 Server listening on port ${PORT}`);
      console.log(`   - API root: http://localhost:${PORT}/`);
      console.log(`   - Uploads served at: http://localhost:${PORT}/uploads/`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  }
}

start();

// catch unhandled rejections / exceptions (good for debugging)
process.on('unhandledRejection', (reason) => {
  console.error('UNHANDLED REJECTION:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});

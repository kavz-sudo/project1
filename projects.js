const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Project = require('../models/Project');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// setup uploads directory
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.random().toString(36).slice(2) + ext);
  }
});
const upload = multer({ storage });

// Create project (authenticated) — supports image upload (field name: image)
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { name, description, tags, priority, deadline, projectManager } = req.body;
    const tagsArr = tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean)) : [];
    const project = new Project({
      name,
      description,
      tags: tagsArr,
      priority: priority || 'Medium',
      deadline: deadline ? new Date(deadline) : undefined,
      projectManager: projectManager || undefined,
      members: [req.user._id],
      createdBy: req.user._id
    });
    if (req.file) {
      project.imageUrl = `/uploads/${req.file.filename}`;
    }
    await project.save();
    const populated = await project.populate('members', 'name email').populate('projectManager', 'name email');
    res.json(populated);
  } catch (err) {
    console.error('PROJECT CREATE ERR', err);
    res.status(500).json({ error: err.message });
  }
});

// Update project
router.put('/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const p = await Project.findById(req.params.id);
    if (!p) return res.status(404).json({ error: 'Project not found' });
    const { name, description, tags, priority, deadline, projectManager } = req.body;
    if (name) p.name = name;
    if (description) p.description = description;
    if (typeof tags !== 'undefined') p.tags = tags.split ? tags.split(',').map(t=>t.trim()).filter(Boolean) : tags;
    if (priority) p.priority = priority;
    if (deadline) p.deadline = new Date(deadline);
    if (projectManager) p.projectManager = projectManager;
    if (req.file) p.imageUrl = `/uploads/${req.file.filename}`;
    await p.save();
    const populated = await p.populate('members', 'name email').populate('projectManager', 'name email');
    res.json(populated);
  } catch (err) {
    console.error('PROJECT UPDATE ERR', err);
    res.status(500).json({ error: err.message });
  }
});

// List all projects for user
router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id }).populate('members','name email').populate('projectManager','name email');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single project
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('members','name email').populate('projectManager','name email');
    if (!project) return res.status(404).json({ error: 'Not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

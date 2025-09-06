const express = require("express");
const router = express.Router();
const Task = require("../models/Task");

// Create Task
router.post("/", async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get tasks by project
router.get("/:projectId", async (req, res) => {
  const tasks = await Task.find({ projectId: req.params.projectId }).populate("assignedTo");
  res.json(tasks);
});

module.exports = router;

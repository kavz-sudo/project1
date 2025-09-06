// Get tasks assigned to current user
router.get('/my', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id }).populate('assignedTo','name email').populate('projectId','name');
    res.json(tasks);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

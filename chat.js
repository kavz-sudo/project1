const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Message = require('../models/Message');

// post message to a project
router.post('/:projectId', auth, async (req,res)=>{
  try{
    const msg = await Message.create({
      projectId: req.params.projectId,
      sender: req.user._id,
      text: req.body.text
    });
    const popped = await msg.populate('sender','name email');
    res.json(popped);
  }catch(err){ res.status(500).json({error:err.message});}
});

// get messages for project
router.get('/:projectId', auth, async (req,res)=>{
  try{
    const msgs = await Message.find({ projectId: req.params.projectId }).populate('sender','name email').sort({ createdAt: 1 });
    res.json(msgs);
  }catch(err){ res.status(500).json({error:err.message});}
});

module.exports = router;

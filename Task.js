const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: { type:String, required:true },
  description: String,
  dueDate: Date,
  status: { type:String, enum: ['Todo','InProgress','Done'], default: 'Todo' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' }
}, { timestamps:true });

module.exports = mongoose.model('Task', TaskSchema);

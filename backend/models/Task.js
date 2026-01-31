const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  status: { type: String, enum: ['pending', 'in-progress', 'done'], default: 'pending' },
  dueDate: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

taskSchema.post('save', async function(doc) {
  if (doc.project) {
    const Project = mongoose.model('Project');
    const Task = mongoose.model('Task');
    
    const tasks = await Task.find({ project: doc.project });
    const allDone = tasks.every(t => t.status === 'done');
    const anyStarted = tasks.some(t => t.status === 'in-progress' || t.status === 'done');
    
    let newStatus = 'pending';
    if (allDone && tasks.length > 0) {
      newStatus = 'completed';
    } else if (anyStarted) {
      newStatus = 'in-progress';
    }
    
    await Project.findByIdAndUpdate(doc.project, { status: newStatus });
  }
});

module.exports = mongoose.model('Task', taskSchema);

const Task = require('../models/Task');
const Leave = require('../models/Leave');
const Attendance = require('../models/Attendance');
const User = require('../models/User');

const getEmployeeStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const tasksToday = await Task.countDocuments({ assignedTo: req.user.id, status: 'pending' });
    const completedTasks = await Task.countDocuments({ assignedTo: req.user.id, status: 'done' });
    const attendance = await Attendance.findOne({ employeeId: req.user.id, date: today });
    const pendingLeaves = await Leave.countDocuments({ employeeId: req.user.id, status: 'pending' });

    res.json({
      tasksToday,
      completedTasks,
      attendanceStatus: attendance ? (attendance.clockOut ? 'Clocked Out' : 'Clocked In') : 'Not Present',
      pendingLeaves
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id }).populate('project');
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    
    // Ensure the task belongs to the employee
    if (task.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only update your own tasks' });
    }

    task.status = req.body.status;
    await task.save(); // This will trigger the project status update hook in Task.js
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const applyLeave = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const leave = new Leave({ 
      ...req.body, 
      employeeId: req.user.id,
      managerId: user.manager 
    });
    await leave.save();
    res.status(201).json(leave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ employeeId: req.user.id });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const clockIn = async (req, res) => {
  try {
    const now = new Date();
    const date = now.toISOString().split('T')[0]; // Use ISO split for consistency
    
    console.log(`Attempting Clock In: User ${req.user.id}, Date ${date}`);

    let attendance = await Attendance.findOne({ employeeId: req.user.id, date });
    if (attendance) {
      console.log(`Clock In failed: Already exists for user ${req.user.id} on ${date}`);
      return res.status(400).json({ message: 'Already clocked in today' });
    }

    attendance = new Attendance({
      employeeId: req.user.id,
      date,
      clockIn: now
    });
    await attendance.save();
    console.log(`Clock In successful: User ${req.user.id}, Date ${date}`);
    res.status(201).json(attendance);
  } catch (err) {
    console.error('Clock In error:', err);
    res.status(500).json({ message: err.message });
  }
};

const clockOut = async (req, res) => {
  try {
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    
    console.log(`Attempting Clock Out: User ${req.user.id}, Date ${date}`);

    const attendance = await Attendance.findOne({ employeeId: req.user.id, date });
    if (!attendance) {
      console.log(`Clock Out failed: No record found for user ${req.user.id} on ${date}`);
      return res.status(404).json({ message: 'No attendance record for today. Did you clock in?' });
    }
    
    if (attendance.clockOut) {
      console.log(`Clock Out failed: Already clocked out for user ${req.user.id} on ${date}`);
      return res.status(400).json({ message: 'Already clocked out today' });
    }

    attendance.clockOut = now;
    await attendance.save();
    console.log(`Clock Out successful: User ${req.user.id}, Date ${date}`);
    res.json(attendance);
  } catch (err) {
    console.error('Clock Out error:', err);
    res.status(500).json({ message: err.message });
  }
};

const getAttendanceHistory = async (req, res) => {
  try {
    const history = await Attendance.find({ employeeId: req.user.id }).sort({ date: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('department', 'name').select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, { name, email }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  getEmployeeStats,
  getMyTasks,
  updateTaskStatus,
  applyLeave,
  getMyLeaves,
  clockIn,
  clockOut,
  getAttendanceHistory,
  getProfile,
  updateProfile
};

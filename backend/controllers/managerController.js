const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Leave = require('../models/Leave');
const Attendance = require('../models/Attendance');

// Manager Dashboard Stats
const getManagerStats = async (req, res) => {
  try {
    const teamMembers = await User.countDocuments({ manager: req.user.id });
    const activeProjects = await Project.countDocuments({ manager: req.user.id, status: 'in-progress' });
    const pendingTasks = await Task.countDocuments({ assignedBy: req.user.id, status: 'pending' });
    
    const pendingLeaves = await Leave.countDocuments({ managerId: req.user.id, status: 'pending' });

    res.json({
      teamMembers,
      activeProjects,
      pendingTasks,
      leaveRequests: pendingLeaves
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Team Management
const getMyTeam = async (req, res) => {
  try {
    const { all } = req.query;
    
    let team;
    if (all === 'true') {
      team = await User.find({ role: 'employee' }).populate('department', 'name');
    } else {
      team = await User.find({ manager: req.user.id }).populate('department', 'name');
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    // Summary Stats
    let totalPresent = 0;
    let totalPendingTasks = 0;
    let totalPendingLeaves = 0;

    const enrichedTeam = await Promise.all(team.map(async (member) => {
      const [attendance, tasks, leaves] = await Promise.all([
        Attendance.findOne({ employeeId: member._id, date: today }),
        Task.find({ assignedTo: member._id }),
        Leave.find({ employeeId: member._id, status: 'pending' })
      ]);

      if (attendance) totalPresent++;
      
      const pendingTasksCount = tasks.filter(t => t.status !== 'done').length;
      const completedTasksCount = tasks.filter(t => t.status === 'done').length;
      totalPendingTasks += pendingTasksCount;
      totalPendingLeaves += leaves.length;

      const completionRate = tasks.length > 0 
        ? Math.round((completedTasksCount / tasks.length) * 100) 
        : 0;
      
      return {
        ...member.toObject(),
        attendance: attendance ? {
          clockIn: attendance.clockIn,
          clockOut: attendance.clockOut,
          status: attendance.status
        } : null,
        taskStats: {
          pending: pendingTasksCount,
          completed: completedTasksCount,
          total: tasks.length,
          completionRate
        },
        pendingLeavesCount: leaves.length
      };
    }));

    res.json({
      team: enrichedTeam,
      summary: {
        totalEmployees: team.length,
        presentToday: totalPresent,
        pendingTasks: totalPendingTasks,
        pendingLeaves: totalPendingLeaves
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('name email');
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const addTeamMember = async (req, res) => {
  try {
    const { name, email, password, department, designation } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = new User({
      name,
      email,
      password,
      department,
      designation,
      role: 'employee',
      manager: req.user.id
    });

    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Project Management
const createProject = async (req, res) => {
  try {
    const project = new Project({ ...req.body, manager: req.user.id });
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ manager: req.user.id }).populate('teamMembers', 'name');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Task Management
const createTask = async (req, res) => {
  try {
    const { assignedTo, project: projectId } = req.body;
    
    // Check if assignedTo is a valid employee
    const employee = await User.findOne({ _id: assignedTo, role: 'employee' });
    if (!employee) {
      return res.status(403).json({ message: 'You can only assign tasks to employees' });
    }

    const task = new Task({ ...req.body, assignedBy: req.user.id });
    await task.save();

    // Update project status if linked
    if (projectId) {
      await updateProjectStatusHelper(projectId);
    }

    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateProjectStatusHelper = async (projectId) => {
  const tasks = await Task.find({ project: projectId });
  if (tasks.length === 0) return;

  const allDone = tasks.every(t => t.status === 'done' || t.status === 'completed');
  const anyStarted = tasks.some(t => t.status !== 'pending');

  let newStatus = 'pending';
  if (allDone) {
    newStatus = 'completed';
  } else if (anyStarted) {
    newStatus = 'in-progress';
  }

  await Project.findByIdAndUpdate(projectId, { status: newStatus });
};

const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedBy: req.user.id }).populate('assignedTo', 'name').populate('project', 'name');
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Leave Management (Manager)
const getTeamLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ managerId: req.user.id }).populate('employeeId', 'name email');
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const leave = await Leave.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(leave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  getManagerStats,
  getMyTeam,
  addTeamMember,
  createProject,
  getProjects,
  updateProject,
  createTask,
  getTasks,
  getTeamLeaves,
  updateLeaveStatus
};

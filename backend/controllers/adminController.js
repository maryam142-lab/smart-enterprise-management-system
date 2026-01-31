const User = require('../models/User');
const Department = require('../models/Department');
const Leave = require('../models/Leave');
const Task = require('../models/Task');

// Dashboard Stats
const getStats = async (req, res) => {
  try {
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    const totalManagers = await User.countDocuments({ role: 'manager' });
    const totalDepartments = await Department.countDocuments();
    const pendingLeaves = await Leave.countDocuments({ status: 'pending' });
    
    // Simple salary summary (sum of all salaries)
    const salarySummary = await User.aggregate([
      { $group: { _id: null, totalSalary: { $sum: "$salary" } } }
    ]);

    res.json({
      totalEmployees,
      totalManagers,
      totalDepartments,
      pendingLeaves,
      monthlySalary: salarySummary[0]?.totalSalary || 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Employee Management
const createUser = async (req, res) => {
  try {
    const userExists = await User.findOne({ email: req.body.email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });
    
    const user = new User(req.body);
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find().populate('department').populate('manager', 'name');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('department').populate('manager', 'name');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    // If password is being updated, it will be hashed by the pre-save hook in User model
    // but findByIdAndUpdate doesn't trigger pre-save hooks easily.
    // For now, let's focus on other fields. If password is provided, we should handle it.
    
    let user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    Object.assign(user, updateData);
    if (password) user.password = password;

    await user.save();
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Department Management
const createDepartment = async (req, res) => {
  try {
    const dept = new Department(req.body);
    await dept.save();
    res.status(201).json(dept);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getDepartments = async (req, res) => {
  try {
    const depts = await Department.find().populate('manager', 'name');
    res.json(depts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDepartmentById = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id).populate('manager', 'name');
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(dept);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteDepartment = async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Leave Management (Admin)
const getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find().populate('employeeId', 'name email role');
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

// Salary Management
const updateSalary = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { salary: req.body.salary }, { new: true });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  getStats,
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
  getAllLeaves,
  updateLeaveStatus,
  updateSalary
};

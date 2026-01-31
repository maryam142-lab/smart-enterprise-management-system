const User = require('../models/User');
const Department = require('../models/Department');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`Login failed: User not found - ${email}`);
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log(`Login failed: Invalid password - ${email}`);
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error('GetMe Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const register = async (req, res) => {
  const { name, email, password, role, department } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      console.log(`Registration failed: User exists - ${email}`);
      return res.status(400).json({ message: 'User already exists' });
    }

    let deptId = null;
    if (department) {
      if (mongoose.Types.ObjectId.isValid(department)) {
        deptId = department;
      } else {
        const dept = await Department.findOne({ name: new RegExp(`^${department}$`, 'i') });
        if (dept) {
          deptId = dept._id;
        } else {
          console.log(`Department not found by name: ${department}`);
          // If not found by name and not a valid ObjectId, we keep it null or could return error
        }
      }
    }

    const user = new User({ name, email, password, role, department: deptId });
    await user.save();
    console.log(`User registered: ${email} with role ${role}`);
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Registration Error Details:', err);
    res.status(400).json({ message: err.message || 'Server error' });
  }
};

module.exports = { login, getMe, register };

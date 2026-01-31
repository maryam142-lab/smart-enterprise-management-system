const express = require('express');
const { 
  getEmployeeStats,
  getMyTasks, updateTaskStatus, 
  applyLeave, getMyLeaves,
  clockIn, clockOut, getAttendanceHistory,
  getProfile, updateProfile
} = require('../controllers/employeeController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken);

router.get('/stats', getEmployeeStats);
router.get('/tasks', getMyTasks);
router.put('/tasks/:id', updateTaskStatus);

router.post('/leaves', applyLeave);
router.get('/leaves', getMyLeaves);

router.post('/attendance/clock-in', clockIn);
router.post('/attendance/clock-out', clockOut);
router.get('/attendance', getAttendanceHistory);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

module.exports = router;

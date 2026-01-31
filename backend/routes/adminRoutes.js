const express = require('express');
const { 
  getStats,
  createUser, getUsers, getUserById, updateUser, deleteUser,
  createDepartment, getDepartments, getDepartmentById, updateDepartment, deleteDepartment,
  getAllLeaves, updateLeaveStatus,
  updateSalary
} = require('../controllers/adminController');
const { verifyToken } = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(verifyToken);
router.use(roleMiddleware(['admin']));

router.get('/stats', getStats);

// User/Employee Routes
router.post('/users', createUser);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Department Routes
router.post('/departments', createDepartment);
router.get('/departments', getDepartments);
router.get('/departments/:id', getDepartmentById);
router.put('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);

// Leave Routes
router.get('/leaves', getAllLeaves);
router.put('/leaves/:id', updateLeaveStatus);

// Salary Routes
router.put('/salary/:id', updateSalary);

module.exports = router;

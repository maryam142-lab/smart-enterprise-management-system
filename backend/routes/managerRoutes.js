const express = require('express');
const { 
  getManagerStats,
  getMyTeam, 
  addTeamMember,
  createProject, getProjects, updateProject,
  createTask, getTasks,
  getTeamLeaves, updateLeaveStatus 
} = require('../controllers/managerController');
const { verifyToken } = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(verifyToken);
router.use(roleMiddleware(['manager', 'admin']));

router.get('/stats', getManagerStats);
router.route('/team')
  .get(getMyTeam)
  .post(addTeamMember);

router.post('/projects', createProject);
router.get('/projects', getProjects);
router.put('/projects/:id', updateProject);

router.post('/tasks', createTask);
router.get('/tasks', getTasks);

router.get('/leaves', getTeamLeaves);
router.put('/leaves/:id', updateLeaveStatus);

module.exports = router;

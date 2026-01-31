const express = require('express');
const router = express.Router();
const { createAnnouncement, getAnnouncements, deleteAnnouncement } = require('../controllers/announcementController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.get('/', verifyToken, getAnnouncements);
router.post('/', verifyToken, isAdmin, createAnnouncement);
router.delete('/:id', verifyToken, isAdmin, deleteAnnouncement);

module.exports = router;

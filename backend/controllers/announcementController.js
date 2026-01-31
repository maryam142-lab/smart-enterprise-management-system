const Announcement = require('../models/Announcement');

const createAnnouncement = async (req, res) => {
  try {
    const announcement = new Announcement({
      ...req.body,
      postedBy: req.user.id
    });
    await announcement.save();
    res.status(201).json(announcement);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getAnnouncements = async (req, res) => {
  try {
    const { role } = req.user;
    let query = { $or: [{ targetRole: 'all' }, { targetRole: role }] };
    
    // Admins see everything
    if (role === 'admin') {
      query = {};
    }

    const announcements = await Announcement.find(query)
      .populate('postedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createAnnouncement,
  getAnnouncements,
  deleteAnnouncement
};

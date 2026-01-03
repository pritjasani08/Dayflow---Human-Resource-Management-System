import models from '../models/index.js';
import { Op } from 'sequelize';

const { Announcement, UserRole } = models;

export const createAnnouncement = async (req, res) => {
  try {
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { title, content, priority, expires_at } = req.body;

    const announcement = await Announcement.create({
      title,
      content,
      created_by: req.user.id,
      priority: priority || 'medium',
      expires_at
    });

    res.status(201).json({ announcement });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAnnouncements = async (req, res) => {
  try {
    const { active_only } = req.query;
    
    const where = {};
    
    if (active_only === 'true') {
      where.is_active = true;
      where[Op.or] = [
        { expires_at: null },
        { expires_at: { [Op.gte]: new Date() } }
      ];
    }

    const announcements = await Announcement.findAll({
      where,
      order: [['created_at', 'DESC']]
    });

    res.json({ announcements });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const announcement = await Announcement.findByPk(id);
    
    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    await announcement.update(req.body);
    res.json({ announcement });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const announcement = await Announcement.findByPk(id);
    
    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    await announcement.destroy();
    res.json({ message: 'Announcement deleted' });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};


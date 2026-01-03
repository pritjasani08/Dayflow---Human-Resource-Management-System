import models from '../models/index.js';
import { Op } from 'sequelize';

const { Holiday, UserRole } = models;

export const createHoliday = async (req, res) => {
  try {
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { name, date, is_optional, description } = req.body;

    const holiday = await Holiday.create({
      name,
      date,
      is_optional: is_optional || false,
      description
    });

    res.status(201).json({ holiday });
  } catch (error) {
    console.error('Create holiday error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getHolidays = async (req, res) => {
  try {
    const { upcoming } = req.query;
    
    const where = {};
    
    if (upcoming === 'true') {
      where.date = {
        [Op.gte]: new Date().toISOString().split('T')[0]
      };
    }

    const holidays = await Holiday.findAll({
      where,
      order: [['date', 'ASC']]
    });

    res.json({ holidays });
  } catch (error) {
    console.error('Get holidays error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const holiday = await Holiday.findByPk(id);
    
    if (!holiday) {
      return res.status(404).json({ error: 'Holiday not found' });
    }

    await holiday.update(req.body);
    res.json({ holiday });
  } catch (error) {
    console.error('Update holiday error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteHoliday = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const holiday = await Holiday.findByPk(id);
    
    if (!holiday) {
      return res.status(404).json({ error: 'Holiday not found' });
    }

    await holiday.destroy();
    res.json({ message: 'Holiday deleted' });
  } catch (error) {
    console.error('Delete holiday error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};


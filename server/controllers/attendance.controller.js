import models from '../models/index.js';
import { Op } from 'sequelize';

const { Attendance } = models;

export const checkIn = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const [attendance, created] = await Attendance.findOrCreate({
      where: {
        user_id: req.user.id,
        date: today
      },
      defaults: {
        user_id: req.user.id,
        date: today,
        check_in: new Date(),
        status: 'present'
      }
    });

    if (!created) {
      return res.status(400).json({ error: 'Already checked in today' });
    }

    res.json({ attendance });
  } catch (error) {
    console.error('Check in error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const checkOut = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const attendance = await Attendance.findOne({
      where: {
        user_id: req.user.id,
        date: today
      }
    });

    if (!attendance) {
      return res.status(404).json({ error: 'No check-in found for today' });
    }

    if (attendance.check_out) {
      return res.status(400).json({ error: 'Already checked out today' });
    }

    attendance.check_out = new Date();
    await attendance.save();

    res.json({ attendance });
  } catch (error) {
    console.error('Check out error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAttendance = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const where = { user_id: req.user.id };
    
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [startDate, endDate]
      };
    }

    const attendance = await Attendance.findAll({
      where,
      order: [['date', 'DESC']]
    });

    res.json({ attendance });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllAttendance = async (req, res) => {
  try {
    const { date } = req.query;
    
    const where = {};
    if (date) {
      where.date = date;
    }

    const attendance = await Attendance.findAll({
      where,
      include: [{
        model: User,
        as: 'user',
        include: [{
          model: Profile,
          as: 'profile'
        }]
      }],
      order: [['date', 'DESC']]
    });

    res.json({ attendance });
  } catch (error) {
    console.error('Get all attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};


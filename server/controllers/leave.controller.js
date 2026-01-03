import models from '../models/index.js';
import { Op } from 'sequelize';

const { LeaveRequest, UserRole, User, Profile } = models;

export const createLeave = async (req, res) => {
  try {
    const { leave_type, start_date, end_date, reason } = req.body;

    if (!leave_type || !start_date || !end_date) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const leave = await LeaveRequest.create({
      user_id: req.user.id,
      leave_type,
      start_date,
      end_date,
      reason
    });

    res.status(201).json({ leave });
  } catch (error) {
    console.error('Create leave error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyLeaves = async (req, res) => {
  try {
    const leaves = await LeaveRequest.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']]
    });

    res.json({ leaves });
  } catch (error) {
    console.error('Get my leaves error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getLeaves = async (req, res) => {
  try {
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { status } = req.query;
    const where = {};
    
    if (status) {
      where.status = status;
    }

    const leaves = await LeaveRequest.findAll({
      where,
      include: [{
        model: User,
        as: 'user',
        include: [{
          model: Profile,
          as: 'profile'
        }]
      }],
      order: [['created_at', 'DESC']]
    });

    res.json({ leaves });
  } catch (error) {
    console.error('Get leaves error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const leave = await LeaveRequest.findByPk(id);
    
    if (!leave) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    leave.status = status;
    leave.approved_by = req.user.id;
    leave.approved_at = new Date();
    await leave.save();

    res.json({ leave });
  } catch (error) {
    console.error('Update leave status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};


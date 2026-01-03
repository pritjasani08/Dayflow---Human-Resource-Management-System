import models from '../models/index.js';
import { Op } from 'sequelize';

const { Profile, UserRole } = models;

export const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findByPk(req.user.id);
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({
      profile,
      role: role?.role || 'employee'
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { phone, address, emergency_contact, date_of_birth } = req.body;

    const profile = await Profile.findByPk(req.user.id);
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    await profile.update({
      phone: phone || profile.phone,
      address: address || profile.address,
      emergency_contact: emergency_contact || profile.emergency_contact,
      date_of_birth: date_of_birth || profile.date_of_birth
    });

    res.json({ profile });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await Profile.findAll({
      include: [{
        model: UserRole,
        as: 'role',
        attributes: ['role']
      }]
    });

    res.json({ users });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};


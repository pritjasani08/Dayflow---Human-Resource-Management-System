import models from '../models/index.js';

const { Payroll, UserRole, User, Profile } = models;

export const getPayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findAll({
      where: { user_id: req.user.id },
      order: [['year', 'DESC'], ['month', 'DESC']]
    });

    res.json({ payroll });
  } catch (error) {
    console.error('Get payroll error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllPayroll = async (req, res) => {
  try {
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const payroll = await Payroll.findAll({
      include: [{
        model: User,
        as: 'user',
        include: [{
          model: Profile,
          as: 'profile'
        }]
      }],
      order: [['year', 'DESC'], ['month', 'DESC']]
    });

    res.json({ payroll });
  } catch (error) {
    console.error('Get all payroll error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createPayroll = async (req, res) => {
  try {
    const role = await UserRole.findOne({ where: { user_id: req.user.id } });
    
    if (role?.role !== 'admin' && role?.role !== 'hr_officer') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { user_id, month, year, basic_salary, allowances, deductions } = req.body;

    const net_salary = parseFloat(basic_salary) + parseFloat(allowances) - parseFloat(deductions);

    const payroll = await Payroll.create({
      user_id,
      month,
      year,
      basic_salary,
      allowances,
      deductions,
      net_salary
    });

    res.status(201).json({ payroll });
  } catch (error) {
    console.error('Create payroll error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};


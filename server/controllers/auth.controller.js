import models from '../models/index.js';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';

const { User, Profile, UserRole } = models;

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '7d'
  });
};

export const signIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check for hardcoded admin
    if (email === 'admin@gmail.com' && password === 'password') {
      // Find or create admin user
      let adminUser = await User.findOne({ where: { email } });
      
      if (!adminUser) {
        adminUser = await User.create({
          email: 'admin@gmail.com',
          password: 'password', // Will be hashed by hook
          email_verified: true
        });

        await Profile.create({
          id: adminUser.id,
          email: 'admin@gmail.com',
          first_name: 'Admin',
          last_name: 'User',
          department: 'Administration',
          designation: 'System Administrator'
        });

        await UserRole.create({
          user_id: adminUser.id,
          role: 'admin'
        });
      }

      const token = generateToken(adminUser.id);
      const profile = await Profile.findByPk(adminUser.id);
      const role = await UserRole.findOne({ where: { user_id: adminUser.id } });

      return res.json({
        user: {
          id: adminUser.id,
          email: adminUser.email,
          email_verified: adminUser.email_verified
        },
        profile,
        role: role?.role || 'employee',
        token
      });
    }

    // Regular user login
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.email_verified) {
      return res.status(403).json({ error: 'Email not verified. Please check your email.' });
    }

    const token = generateToken(user.id);
    const profile = await Profile.findByPk(user.id);
    const role = await UserRole.findOne({ where: { user_id: user.id } });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        email_verified: user.email_verified
      },
      profile,
      role: role?.role || 'employee',
      token
    });
  } catch (error) {
    console.error('Sign in error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const signUp = async (req, res) => {
  try {
    const { email, password, first_name, last_name } = req.body;

    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Create user (password will be hashed by hook)
    const user = await User.create({
      email,
      password,
      email_verified: false // Require email verification
    });

    // Create profile
    const profile = await Profile.create({
      id: user.id,
      email,
      first_name,
      last_name
    });

    // Create role (default: employee)
    await UserRole.create({
      user_id: user.id,
      role: 'employee'
    });

    // TODO: Send verification email
    // For now, auto-verify for testing
    await user.update({ email_verified: true });

    const token = generateToken(user.id);

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        email_verified: user.email_verified
      },
      profile,
      role: 'employee',
      token
    });
  } catch (error) {
    console.error('Sign up error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;
    // TODO: Implement email verification
    res.json({ message: 'Email verification not yet implemented' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;
    // TODO: Implement resend verification
    res.json({ message: 'Resend verification not yet implemented' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};


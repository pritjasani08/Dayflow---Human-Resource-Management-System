import { sequelize } from './config/database.js';
import models from './models/index.js';
import bcrypt from 'bcryptjs';

const syncDatabase = async () => {
  try {
    console.log('🔄 Syncing database...');
    
    // Sync all models
    await sequelize.sync({ force: false, alter: true });
    console.log('✅ Database synced successfully');
    
    // Create admin user if not exists
    const { User, Profile, UserRole } = models;
    
    const adminEmail = 'admin@gmail.com';
    const adminPassword = 'password';
    
    // Check if admin user exists
    let adminUser = await User.findOne({ where: { email: adminEmail } });
    
    if (!adminUser) {
      // Create admin user
      adminUser = await User.create({
        email: adminEmail,
        password: adminPassword,
        email_verified: true
      });
      
      // Create admin profile
      await Profile.create({
        id: adminUser.id,
        email: adminEmail,
        first_name: 'Admin',
        last_name: 'User',
        department: 'Administration',
        designation: 'System Administrator',
        employee_id: 'ADMIN001'
      });
      
      // Assign admin role
      await UserRole.create({
        user_id: adminUser.id,
        role: 'admin'
      });
      
      console.log('✅ Admin user created successfully');
      console.log(`📧 Email: ${adminEmail}`);
      console.log(`🔑 Password: ${adminPassword}`);
    } else {
      console.log('✅ Admin user already exists');
    }
    
    console.log('🎉 Database setup complete!');
    
  } catch (error) {
    console.error('❌ Error syncing database:', error);
  } finally {
    await sequelize.close();
  }
};

syncDatabase();

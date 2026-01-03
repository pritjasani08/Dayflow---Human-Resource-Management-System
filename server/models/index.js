import { sequelize } from '../config/database.js';
import User from './User.js';
import Profile from './Profile.js';
import UserRole from './UserRole.js';
import Attendance from './Attendance.js';
import LeaveRequest from './LeaveRequest.js';
import Payroll from './Payroll.js';
import Announcement from './Announcement.js';
import Holiday from './Holiday.js';

// Define associations
User.hasOne(Profile, { foreignKey: 'id', as: 'profile' });
Profile.belongsTo(User, { foreignKey: 'id', as: 'user' });

User.hasOne(UserRole, { foreignKey: 'user_id', as: 'role' });
UserRole.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Attendance, { foreignKey: 'user_id', as: 'attendance' });
Attendance.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(LeaveRequest, { foreignKey: 'user_id', as: 'leaveRequests' });
LeaveRequest.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Payroll, { foreignKey: 'user_id', as: 'payroll' });
Payroll.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Announcement, { foreignKey: 'created_by', as: 'announcements' });
Announcement.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

const models = {
  User,
  Profile,
  UserRole,
  Attendance,
  LeaveRequest,
  Payroll,
  Announcement,
  Holiday,
  sequelize
};

export default models;


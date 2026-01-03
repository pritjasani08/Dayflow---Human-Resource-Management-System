import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const UserRole = sequelize.define('UserRole', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE',
    unique: true
  },
  role: {
    type: DataTypes.ENUM('admin', 'hr_officer', 'employee'),
    allowNull: false,
    defaultValue: 'employee'
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'user_roles',
  timestamps: true,
  underscored: true
});

export default UserRole;


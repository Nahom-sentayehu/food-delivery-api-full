const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./User');
const Restaurant = require('./Restaurant');

const Order = sequelize.define('Order', {
  status: { type: DataTypes.STRING, defaultValue: 'pending' }
}, { timestamps: true });

Order.belongsTo(User, { foreignKey: 'userId' });
Order.belongsTo(Restaurant, { foreignKey: 'restaurantId' });

module.exports = Order;
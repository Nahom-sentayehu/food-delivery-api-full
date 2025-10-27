const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const Restaurant = require('./Restaurant');

const MenuItem = sequelize.define('MenuItem', {
  name: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.FLOAT, allowNull: false }
}, { timestamps: true });

MenuItem.belongsTo(Restaurant, { foreignKey: 'restaurantId' });

module.exports = MenuItem;
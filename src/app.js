const express = require('express');
const app = express();
app.use(express.json());

const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');       // ✅ auth routes
const restaurantRoutes = require('./routes/restaurantRoutes');
const orderRoutes = require('./routes/orderRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderItemRoutes = require('./routes/orderItemRoutes');

app.get('/', (req, res) => res.send('Food Delivery API is running 🚀'));

// ✅ Make sure this line exists
app.use('/auth', authRoutes);   

app.use('/users', userRoutes);
app.use('/restaurants', restaurantRoutes);
app.use('/orders', orderRoutes);
app.use('/menu', menuRoutes);
app.use('/orders', orderItemRoutes);

module.exports = app;

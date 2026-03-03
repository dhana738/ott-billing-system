const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const authMiddleware = require('./middleware/auth');
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// PUBLIC routes
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'Digi Cable Management System API is running!' });

});

// PROTECTED routes
app.use('/api/customers', authMiddleware, customerRoutes);
app.use('/api/payments', authMiddleware, paymentRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);

db.query('SELECT 1')
    .then(() => {
        console.log('Connected to MySQL database');
        app.listen(PORT, () => {
            console.log('Server running on http://localhost:' + PORT);
        });
    })
    .catch((err) => {
        console.error('Database connection failed:', err.message);
    });
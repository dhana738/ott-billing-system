const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// ==========================================
// POST /api/auth/register  — Create new user
// ==========================================
router.post('/register', async (req, res) => {
    try {
        const { username, password, full_name, role } = req.body;

        // Check if username already exists
        const [existing] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'Username already exists!' });
        }

        // Hash the password (scramble it)
        // The number 10 means "hash it 10 times" for extra security
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save user to database (with hashed password, NOT plain text)
        const [result] = await db.query(
            'INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)',
            [username, hashedPassword, full_name, role || 'staff']
        );

        res.status(201).json({ message: 'User registered successfully!', id: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Error registering user', error: error.message });
    }
});

// ==========================================
// POST /api/auth/login  — Login and get token
// ==========================================
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Step 1: Find user by username
        const [users] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const user = users[0];

        // Step 2: Compare entered password with hashed password in database
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        // Step 3: Create a JWT token (digital wristband)
        // This token contains: user id, username, and role
        // It expires in 24 hours (then user must login again)
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Step 4: Send token back to frontend
        res.json({
            message: 'Login successful!',
            token: token,
            user: {
                id: user.id,
                username: user.username,
                full_name: user.full_name,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
});

module.exports = router;
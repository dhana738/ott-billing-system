const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all customers
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM customers ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching customers', error: error.message });
    }
});

// GET single customer by ID
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching customer', error: error.message });
    }
});

// SEARCH customer by NSC ID
router.get('/search/:nscId', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM customers WHERE nsc_id = ?', [req.params.nscId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error searching customer', error: error.message });
    }
});

// POST - Add new customer
router.post('/', async (req, res) => {
    try {
        const { full_name, phone, email, address, nsc_id, plan_name, monthly_fee } = req.body;
        const [result] = await db.query(
            'INSERT INTO customers (full_name, phone, email, address, nsc_id, plan_name, monthly_fee) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [full_name, phone, email, address, nsc_id, plan_name, monthly_fee]
        );
        res.status(201).json({ message: 'Customer added successfully', id: result.insertId });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'NSC ID already exists!' });
        }
        res.status(500).json({ message: 'Error adding customer', error: error.message });
    }
});

// PUT - Update customer
router.put('/:id', async (req, res) => {
    try {
        const { full_name, phone, email, address, nsc_id, plan_name, monthly_fee } = req.body;
        const [result] = await db.query(
            'UPDATE customers SET full_name=?, phone=?, email=?, address=?, nsc_id=?, plan_name=?, monthly_fee=? WHERE id=?',
            [full_name, phone, email, address, nsc_id, plan_name, monthly_fee, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        res.json({ message: 'Customer updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating customer', error: error.message });
    }
});

// DELETE customer
router.delete('/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting customer', error: error.message });
    }
});

module.exports = router;
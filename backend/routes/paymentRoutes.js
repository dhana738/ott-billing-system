const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all payments (with customer name)
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT p.*, c.full_name, c.nsc_id 
            FROM payments p 
            JOIN customers c ON p.customer_id = c.id 
            ORDER BY p.payment_date DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching payments', error: error.message });
    }
});

// GET payments for a specific customer
router.get('/customer/:customerId', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM payments WHERE customer_id = ? ORDER BY payment_date DESC',
            [req.params.customerId]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching payments', error: error.message });
    }
});

// GET balance for a customer (total fee - total paid)
router.get('/balance/:customerId', async (req, res) => {
    try {
        // Get customer's monthly fee and join date
        const [customer] = await db.query('SELECT * FROM customers WHERE id = ?', [req.params.customerId]);
        if (customer.length === 0) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        // Calculate months since joining
        const joinDate = new Date(customer[0].created_at);
        const now = new Date();
        const monthsDiff = (now.getFullYear() - joinDate.getFullYear()) * 12 + (now.getMonth() - joinDate.getMonth()) + 1;
        const totalDue = monthsDiff * customer[0].monthly_fee;

        // Get total paid
        const [payments] = await db.query(
            'SELECT COALESCE(SUM(amount_paid), 0) as total_paid FROM payments WHERE customer_id = ?',
            [req.params.customerId]
        );

        const totalPaid = payments[0].total_paid;
        const balance = totalDue - totalPaid;

        res.json({
            customer_name: customer[0].full_name,
            nsc_id: customer[0].nsc_id,
            monthly_fee: customer[0].monthly_fee,
            months_active: monthsDiff,
            total_due: totalDue,
            total_paid: totalPaid,
            balance: balance
        });
    } catch (error) {
        res.status(500).json({ message: 'Error calculating balance', error: error.message });
    }
});

// GET recharge due list (customers who haven't paid this month)
router.get('/due-list/today', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT c.id, c.full_name, c.phone, c.nsc_id, c.plan_name, c.monthly_fee,
                   MAX(p.payment_date) as last_payment_date
            FROM customers c
            LEFT JOIN payments p ON c.id = p.customer_id
            GROUP BY c.id
            HAVING last_payment_date IS NULL 
               OR last_payment_date < DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            ORDER BY last_payment_date ASC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching due list', error: error.message });
    }
});

// POST - Record a payment
router.post('/', async (req, res) => {
    try {
        const { customer_id, amount_paid, payment_date, payment_method, remarks } = req.body;
        const [result] = await db.query(
            'INSERT INTO payments (customer_id, amount_paid, payment_date, payment_method, remarks) VALUES (?, ?, ?, ?, ?)',
            [customer_id, amount_paid, payment_date, payment_method, remarks]
        );
        res.status(201).json({ message: 'Payment recorded successfully', id: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Error recording payment', error: error.message });
    }
});

module.exports = router;
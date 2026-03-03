const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET /api/dashboard/stats
router.get('/stats', async (req, res) => {
    try {
        const [customerCount] = await db.query('SELECT COUNT(*) as total FROM customers');
        const [revenue] = await db.query('SELECT COALESCE(SUM(amount_paid), 0) as total FROM payments');
        const [dueCount] = await db.query(`
            SELECT COUNT(*) as total FROM customers c
            WHERE c.id NOT IN (
                SELECT DISTINCT customer_id FROM payments
                WHERE payment_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            )
        `);
        const [monthlyRevenue] = await db.query(`
            SELECT COALESCE(SUM(amount_paid), 0) as total FROM payments
            WHERE MONTH(payment_date) = MONTH(CURDATE())
            AND YEAR(payment_date) = YEAR(CURDATE())
        `);

        res.json({
            totalCustomers: customerCount[0].total,
            totalRevenue: revenue[0].total,
            pendingDues: dueCount[0].total,
            monthlyRevenue: monthlyRevenue[0].total
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stats', error: error.message });
    }
});

// GET /api/dashboard/plan-distribution
router.get('/plan-distribution', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT plan_name, COUNT(*) as count
            FROM customers
            GROUP BY plan_name
            ORDER BY count DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching plan distribution', error: error.message });
    }
});

// GET /api/dashboard/monthly-revenue
router.get('/monthly-revenue', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                DATE_FORMAT(payment_date, '%Y-%m') as month,
                DATE_FORMAT(payment_date, '%b %Y') as month_label,
                SUM(amount_paid) as total
            FROM payments
            WHERE payment_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY month, month_label
            ORDER BY month ASC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching monthly revenue', error: error.message });
    }
});

// GET /api/dashboard/customer-growth
router.get('/customer-growth', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                DATE_FORMAT(created_at, '%Y-%m') as month,
                DATE_FORMAT(created_at, '%b %Y') as month_label,
                COUNT(*) as new_customers
            FROM customers
            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY month, month_label
            ORDER BY month ASC
        `);

        // Build cumulative total
        let cumulative = 0;
        const result = rows.map(row => {
            cumulative += row.new_customers;
            return { ...row, cumulative_total: cumulative };
        });

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching customer growth', error: error.message });
    }
});

// GET /api/dashboard/recent-payments
router.get('/recent-payments', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT p.*, c.full_name, c.nsc_id
            FROM payments p
            JOIN customers c ON p.customer_id = c.id
            ORDER BY p.created_at DESC
            LIMIT 5
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching recent payments', error: error.message });
    }
});

// GET /api/dashboard/payment-methods
router.get('/payment-methods', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT payment_method, COUNT(*) as count, SUM(amount_paid) as total
            FROM payments
            GROUP BY payment_method
            ORDER BY total DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching payment methods', error: error.message });
    }
});

module.exports = router;

import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

function AddPayment() {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [form, setForm] = useState({
        customer_id: '', amount_paid: '', payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'Cash', remarks: ''
    });
    const [balance, setBalance] = useState(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        api.get('/customers').then(res => setCustomers(res.data));
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const checkBalance = async (customerId) => {
        if (!customerId) return;
        try {
            const res = await api.get(`/payments/balance/${customerId}`);
            setBalance(res.data);
            setForm(prev => ({ ...prev, amount_paid: res.data.monthly_fee }));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/payments', form);
            setMessage('Payment recorded successfully!');
            setTimeout(() => navigate('/payments'), 1500);
        } catch (err) {
            setMessage('Error recording payment');
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-md-6">
                <div className="card p-4">
                    <h2 className="page-title">Record Payment</h2>
                    {message && <div className="alert alert-success">{message}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Select Customer *</label>
                            <select className="form-select" name="customer_id" value={form.customer_id}
                                onChange={(e) => { handleChange(e); checkBalance(e.target.value); }} required>
                                <option value="">-- Choose Customer --</option>
                                {customers.map(c => (
                                    <option key={c.id} value={c.id}>{c.full_name} ({c.nsc_id})</option>
                                ))}
                            </select>
                        </div>
                        {balance && (
                            <div className="alert alert-info">
                                <strong>Balance Info:</strong><br />
                                Monthly Fee: ₹{balance.monthly_fee}<br />
                                Total Due: ₹{balance.total_due}<br />
                                Total Paid: ₹{balance.total_paid}<br />
                                <strong>Outstanding: ₹{balance.balance}</strong>
                            </div>
                        )}
                        <div className="mb-3">
                            <label className="form-label">Amount *</label>
                            <input type="number" className="form-control" name="amount_paid" value={form.amount_paid} onChange={handleChange} required />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Payment Date *</label>
                            <input type="date" className="form-control" name="payment_date" value={form.payment_date} onChange={handleChange} required />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Payment Method</label>
                            <select className="form-select" name="payment_method" value={form.payment_method} onChange={handleChange}>
                                <option value="Cash">Cash</option>
                                <option value="UPI">UPI</option>
                                <option value="Card">Card</option>
                                <option value="Online">Online Transfer</option>
                            </select>
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Remarks</label>
                            <input type="text" className="form-control" name="remarks" value={form.remarks} onChange={handleChange} />
                        </div>
                        <button type="submit" className="btn btn-primary w-100">Record Payment</button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default AddPayment;
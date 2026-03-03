import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

function AddCustomer() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        full_name: '', phone: '', email: '', address: '',
        nsc_id: '', plan_name: 'Basic', monthly_fee: 199
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handlePlanChange = (e) => {
        const plans = { 'Basic': 199, 'Standard': 399, 'Premium': 599 };
        setForm({ ...form, plan_name: e.target.value, monthly_fee: plans[e.target.value] });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            await api.post('/customers', form);
            setMessage('Customer added successfully!');
            setTimeout(() => navigate('/'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Error adding customer');
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-md-6">
                <div className="card p-4">
                    <h2 className="page-title">Digi Cable - Add New Customer</h2>
                    {message && <div className="alert alert-success">{message}</div>}
                    {error && <div className="alert alert-danger">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Full Name *</label>
                            <input type="text" className="form-control" name="full_name" value={form.full_name} onChange={handleChange} required />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Phone *</label>
                            <input type="text" className="form-control" name="phone" value={form.phone} onChange={handleChange} required />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Email</label>
                            <input type="email" className="form-control" name="email" value={form.email} onChange={handleChange} />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Address</label>
                            <input type="text" className="form-control" name="address" value={form.address} onChange={handleChange} />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">NSC ID *</label>
                            <input type="text" className="form-control" name="nsc_id" value={form.nsc_id} onChange={handleChange} required placeholder="e.g. NSC-1005" />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Plan</label>
                            <select className="form-select" name="plan_name" value={form.plan_name} onChange={handlePlanChange}>
                                <option value="Basic">Basic - ₹199/month</option>
                                <option value="Standard">Standard - ₹399/month</option>
                                <option value="Premium">Premium - ₹599/month</option>
                            </select>
                        </div>
                        <button type="submit" className="btn btn-primary w-100">Add Customer</button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default AddCustomer;
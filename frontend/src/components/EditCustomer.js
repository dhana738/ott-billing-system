import React, { useState, useEffect } from 'react';
import api from '../api';
import { useParams, useNavigate } from 'react-router-dom';

function EditCustomer() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        full_name: '',
        phone: '',
        email: '',
        address: '',
        nsc_id: '',
        plan_name: 'Basic',
        monthly_fee: 199
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                const response = await api.get('/customers/' + id);
                const c = response.data;
                setForm({
                    full_name: c.full_name || '',
                    phone: c.phone || '',
                    email: c.email || '',
                    address: c.address || '',
                    nsc_id: c.nsc_id || '',
                    plan_name: c.plan_name || 'Basic',
                    monthly_fee: c.monthly_fee || 199
                });
            } catch (err) {
                setError('Customer not found or error loading data.');
            } finally {
                setLoading(false);
            }
        };
        fetchCustomer();
    }, [id]);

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
            await api.put('/customers/' + id, form);
            setMessage('Customer updated successfully!');
            setTimeout(() => navigate('/customers'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Error updating customer');
        }
    };

    if (loading) {
        return (
            <div className="text-center mt-5">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading customer data...</p>
            </div>
        );
    }

    return (
        <div className="row justify-content-center">
            <div className="col-md-6">
                <div className="card p-4">
                    <h2 className="page-title">Edit Customer</h2>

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
                            <input type="text" className="form-control" name="nsc_id" value={form.nsc_id} onChange={handleChange} required />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Plan</label>
                            <select className="form-select" name="plan_name" value={form.plan_name} onChange={handlePlanChange}>
                                <option value="Basic">Basic - Rs.199/month</option>
                                <option value="Standard">Standard - Rs.399/month</option>
                                <option value="Premium">Premium - Rs.599/month</option>
                            </select>
                        </div>
                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary flex-grow-1">Update Customer</button>
                            <button type="button" className="btn btn-secondary" onClick={() => navigate('/customers')}>Cancel</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default EditCustomer;
import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

function CustomerList() {
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await api.get('/customers');
            setCustomers(response.data);
        } catch (error) {
            console.error('Error fetching customers:', error);
        }
    };

    const deleteCustomer = async (id) => {
        if (window.confirm('Are you sure you want to delete this customer? All their payment records will also be deleted.')) {
            try {
                await api.delete('/customers/' + id);
                fetchCustomers();
            } catch (error) {
                console.error('Error deleting customer:', error);
            }
        }
    };

    const filtered = customers.filter(c =>
        c.full_name.toLowerCase().includes(search.toLowerCase()) ||
        c.nsc_id.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search)
    );

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="page-title mb-0">Customer List</h2>
                <button className="btn btn-primary" onClick={() => navigate('/add-customer')}>
                    + Add Customer
                </button>
            </div>

            <input
                type="text"
                className="form-control search-bar mb-3"
                placeholder="Search by name, NSC ID, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <div className="card">
                <div className="table-responsive">
                    <table className="table mb-0">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Phone</th>
                                <th>NSC ID</th>
                                <th>Plan</th>
                                <th>Monthly Fee</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(customer => (
                                <tr key={customer.id}>
                                    <td>{customer.id}</td>
                                    <td>{customer.full_name}</td>
                                    <td>{customer.phone}</td>
                                    <td><strong>{customer.nsc_id}</strong></td>
                                    <td>{customer.plan_name}</td>
                                    <td>Rs.{customer.monthly_fee}</td>
                                    <td>
                                        <button
                                            className="btn btn-sm me-2"
                                            style={{
                                                backgroundColor: '#0f3460',
                                                color: 'white',
                                                borderRadius: '6px'
                                            }}
                                            onClick={() => navigate('/edit-customer/' + customer.id)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => deleteCustomer(customer.id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filtered.length === 0 && (
                    <p className="text-muted text-center py-4">No customers found.</p>
                )}
            </div>
        </div>
    );
}

export default CustomerList;

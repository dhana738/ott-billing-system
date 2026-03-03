import React, { useState, useEffect } from 'react';
import api from '../api';

function DueList() {
    const [dueList, setDueList] = useState([]);

    useEffect(() => {
        const fetchDueList = async () => {
            try {
                const response = await api.get('/payments/due-list/today');
                setDueList(response.data);
            } catch (error) {
                console.error('Error fetching due list:', error);
            }
        };
        fetchDueList();
    }, []);

    return (
        <div>
            <h2 className="page-title">Recharge Due List</h2>
            <p className="text-muted">Customers who haven't paid in the last 30 days</p>
            {dueList.length === 0 ? (
                <div className="alert alert-success">All customers are up to date!</div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Phone</th>
                                <th>NSC ID</th>
                                <th>Plan</th>
                                <th>Monthly Fee</th>
                                <th>Last Payment</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dueList.map(c => (
                                <tr key={c.id}>
                                    <td>{c.full_name}</td>
                                    <td>{c.phone}</td>
                                    <td><strong>{c.nsc_id}</strong></td>
                                    <td>{c.plan_name}</td>
                                    <td>₹{c.monthly_fee}</td>
                                    <td>{c.last_payment_date ? new Date(c.last_payment_date).toLocaleDateString('en-IN') : 'Never'}</td>
                                    <td><span className="badge-due">DUE</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default DueList;
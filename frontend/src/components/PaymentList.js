import React, { useState, useEffect } from 'react';
import api from '../api';

function PaymentList() {
    const [payments, setPayments] = useState([]);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const response = await api.get('/payments');
                setPayments(response.data);
            } catch (error) {
                console.error('Error fetching payments:', error);
            }
        };
        fetchPayments();
    }, []);

    return (
        <div>
            <h2 className="page-title">Payment History</h2>
            <div className="table-responsive">
                <table className="table table-striped">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Customer</th>
                            <th>NSC ID</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Method</th>
                            <th>Remarks</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.map(p => (
                            <tr key={p.id}>
                                <td>{p.id}</td>
                                <td>{p.full_name}</td>
                                <td>{p.nsc_id}</td>
                                <td>₹{p.amount_paid}</td>
                                <td>{new Date(p.payment_date).toLocaleDateString('en-IN')}</td>
                                <td>{p.payment_method}</td>
                                <td>{p.remarks}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {payments.length === 0 && <p className="text-muted">No payments recorded yet.</p>}
        </div>
    );
}

export default PaymentList;
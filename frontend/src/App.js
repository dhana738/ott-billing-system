import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import CustomerList from './components/CustomerList';
import AddCustomer from './components/AddCustomer';
import EditCustomer from './components/EditCustomer';
import PaymentList from './components/PaymentList';
import AddPayment from './components/AddPayment';
import DueList from './components/DueList';
import Login from './components/Login';

function App() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        if (savedUser && token) {
            setUser(JSON.parse(savedUser));
        }
    }, []);

    const handleLogin = (userData) => {
        setUser(userData);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    if (!user) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <Router>
            <Navbar user={user} onLogout={handleLogout} />
            <div className="container-fluid px-4 mt-4">
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/customers" element={<CustomerList />} />
                    <Route path="/add-customer" element={<AddCustomer />} />
                    <Route path="/edit-customer/:id" element={<EditCustomer />} />
                    <Route path="/payments" element={<PaymentList />} />
                    <Route path="/add-payment" element={<AddPayment />} />
                    <Route path="/due-list" element={<DueList />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
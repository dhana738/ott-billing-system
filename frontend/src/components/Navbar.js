import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar({ user, onLogout }) {
    const location = useLocation();

    const isActive = (path) => {
        if (path === '/' && location.pathname === '/') return 'nav-link active';
        if (path !== '/' && location.pathname.startsWith(path)) return 'nav-link active';
        return 'nav-link';
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-custom">
            <div className="container-fluid px-4">
                <Link className="navbar-brand" to="/">
                    <span className="brand-digi">Digi</span>
                    <span className="brand-cable"> Cable</span>
                </Link>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item">
                            <Link className={isActive('/')} to="/">Dashboard</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={isActive('/customers')} to="/customers">Customers</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={isActive('/add-customer')} to="/add-customer">Add Customer</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={isActive('/payments')} to="/payments">Payments</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={isActive('/add-payment')} to="/add-payment">Record Payment</Link>
                        </li>
                        <li className="nav-item">
                            <Link className={`${isActive('/due-list')} nav-link-due`} to="/due-list">Due List</Link>
                        </li>
                    </ul>
                    <ul className="navbar-nav">
                        <li className="nav-item">
                            <span className="nav-link user-info">
                                {user?.full_name} ({user?.role})
                            </span>
                        </li>
                        <li className="nav-item">
                            <button className="btn btn-logout btn-sm ms-2" onClick={onLogout}>
                                Logout
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;;
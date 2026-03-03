import React, { useState, useEffect } from 'react';
import api from '../api';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale, LinearScale, BarElement, LineElement,
    PointElement, ArcElement, Title, Tooltip, Legend, Filler
);

function Dashboard() {
    const [stats, setStats] = useState(null);
    const [planData, setPlanData] = useState([]);
    const [revenueData, setRevenueData] = useState([]);
    const [growthData, setGrowthData] = useState([]);
    const [recentPayments, setRecentPayments] = useState([]);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            const [statsRes, planRes, revenueRes, growthRes, recentRes, methodsRes] = await Promise.all([
                api.get('/dashboard/stats'),
                api.get('/dashboard/plan-distribution'),
                api.get('/dashboard/monthly-revenue'),
                api.get('/dashboard/customer-growth'),
                api.get('/dashboard/recent-payments'),
                api.get('/dashboard/payment-methods')
            ]);
            setStats(statsRes.data);
            setPlanData(planRes.data);
            setRevenueData(revenueRes.data);
            setGrowthData(growthRes.data);
            setRecentPayments(recentRes.data);
            setPaymentMethods(methodsRes.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center mt-5">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading dashboard...</p>
            </div>
        );
    }

    // Theme colors
    const navy = '#1a1a2e';
    const darkBlue = '#0f3460';
    const gold = '#e2b714';


    // Bar Chart
    const barChartData = {
        labels: revenueData.map(r => r.month_label),
        datasets: [{
            label: 'Revenue (Rs.)',
            data: revenueData.map(r => r.total),
            backgroundColor: 'rgba(15, 52, 96, 0.7)',
            borderColor: darkBlue,
            borderWidth: 2,
            borderRadius: 8
        }]
    };

    const barChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Monthly Revenue Collection', font: { size: 16, weight: 'bold' }, color: navy }
        },
        scales: {
            y: { beginAtZero: true, ticks: { callback: (v) => 'Rs.' + v } }
        }
    };

    // Doughnut: Plans
    const planColors = [darkBlue, '#1cc88a', gold, '#e74a3b', '#858796'];
    const doughnutData = {
        labels: planData.map(p => p.plan_name),
        datasets: [{
            data: planData.map(p => p.count),
            backgroundColor: planColors.slice(0, planData.length),
            borderWidth: 3,
            borderColor: '#ffffff'
        }]
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: { display: true, text: 'Plan Distribution', font: { size: 16, weight: 'bold' }, color: navy },
            legend: { position: 'bottom' }
        }
    };

    // Line Chart: Growth
    const lineChartData = {
        labels: growthData.map(g => g.month_label),
        datasets: [
            {
                label: 'Total Customers',
                data: growthData.map(g => g.cumulative_total),
                borderColor: darkBlue,
                backgroundColor: 'rgba(15, 52, 96, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: darkBlue,
                pointRadius: 5
            },
            {
                label: 'New Customers',
                data: growthData.map(g => g.new_customers),
                borderColor: gold,
                backgroundColor: 'rgba(226, 183, 20, 0.1)',
                fill: false,
                tension: 0.4,
                pointBackgroundColor: gold,
                pointRadius: 5,
                borderDash: [5, 5]
            }
        ]
    };

    const lineChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: { display: true, text: 'Customer Growth', font: { size: 16, weight: 'bold' }, color: navy },
            legend: { position: 'bottom' }
        },
        scales: { y: { beginAtZero: true } }
    };

    // Doughnut: Payment Methods
    const methodColors = [darkBlue, '#1cc88a', gold, '#e74a3b', '#858796'];
    const methodChartData = {
        labels: paymentMethods.map(m => m.payment_method),
        datasets: [{
            data: paymentMethods.map(m => m.count),
            backgroundColor: methodColors.slice(0, paymentMethods.length),
            borderWidth: 3,
            borderColor: '#ffffff'
        }]
    };

    const methodChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: { display: true, text: 'Payment Methods', font: { size: 16, weight: 'bold' }, color: navy },
            legend: { position: 'bottom' }
        }
    };

    return (
        <div>
            <h2 className="page-title">Dashboard</h2>

            {/* STAT CARDS */}
            <div className="row mb-4">
                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card stat-card stat-card-blue p-3 position-relative">
                        <div className="stat-icon">👥</div>
                        <div className="stat-label">Total Customers</div>
                        <div className="stat-value">{stats?.totalCustomers || 0}</div>
                    </div>
                </div>
                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card stat-card stat-card-green p-3 position-relative">
                        <div className="stat-icon">💰</div>
                        <div className="stat-label">Total Revenue</div>
                        <div className="stat-value">Rs.{stats?.totalRevenue || 0}</div>
                    </div>
                </div>
                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card stat-card stat-card-gold p-3 position-relative">
                        <div className="stat-icon">📅</div>
                        <div className="stat-label">This Month</div>
                        <div className="stat-value">Rs.{stats?.monthlyRevenue || 0}</div>
                    </div>
                </div>
                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card stat-card stat-card-red p-3 position-relative">
                        <div className="stat-icon">⚠️</div>
                        <div className="stat-label">Pending Dues</div>
                        <div className="stat-value">{stats?.pendingDues || 0}</div>
                    </div>
                </div>
            </div>

            {/* CHARTS ROW 1 */}
            <div className="row mb-4">
                <div className="col-lg-8 mb-3">
                    <div className="chart-card">
                        <div style={{ height: '350px' }}>
                            <Bar data={barChartData} options={barChartOptions} />
                        </div>
                    </div>
                </div>
                <div className="col-lg-4 mb-3">
                    <div className="chart-card">
                        <div style={{ height: '350px' }}>
                            <Doughnut data={doughnutData} options={doughnutOptions} />
                        </div>
                    </div>
                </div>
            </div>

            {/* CHARTS ROW 2 */}
            <div className="row mb-4">
                <div className="col-lg-8 mb-3">
                    <div className="chart-card">
                        <div style={{ height: '350px' }}>
                            <Line data={lineChartData} options={lineChartOptions} />
                        </div>
                    </div>
                </div>
                <div className="col-lg-4 mb-3">
                    <div className="chart-card">
                        <div style={{ height: '350px' }}>
                            <Doughnut data={methodChartData} options={methodChartOptions} />
                        </div>
                    </div>
                </div>
            </div>

            {/* RECENT PAYMENTS */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header-custom">
                            <h5 className="mb-0">Recent Payments</h5>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table mb-0">
                                    <thead>
                                        <tr>
                                            <th>Customer</th>
                                            <th>NSC ID</th>
                                            <th>Amount</th>
                                            <th>Date</th>
                                            <th>Method</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentPayments.map(p => (
                                            <tr key={p.id}>
                                                <td>{p.full_name}</td>
                                                <td><strong>{p.nsc_id}</strong></td>
                                                <td style={{ color: '#1cc88a', fontWeight: 700 }}>Rs.{p.amount_paid}</td>
                                                <td>{new Date(p.payment_date).toLocaleDateString('en-IN')}</td>
                                                <td><span className="badge" style={{ background: darkBlue }}>{p.payment_method}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {recentPayments.length === 0 && (
                                    <p className="text-muted text-center mt-3">No payments yet</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
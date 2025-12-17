import React, { Component } from 'react';
import { Row, Col, Card, Button } from 'react-bootstrap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { AuthService } from '../../utils/auth';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';

class Dashboard extends Component {
    constructor(props) {
        super(props);
        this.state = {
            user: AuthService.getCurrentUser(),
            stats: {
                users: 0,
                tenants: 0,
                active: 0
            },
            chartData: [
                { name: 'Mon', sales: 4000 },
                { name: 'Tue', sales: 3000 },
                { name: 'Wed', sales: 2000 },
                { name: 'Thu', sales: 2780 },
                { name: 'Fri', sales: 1890 },
                { name: 'Sat', sales: 2390 },
                { name: 'Sun', sales: 3490 },
            ]
        };
    }

    componentDidMount() {
        this.fetchStats();
    }

    fetchStats = async () => {
        try {
            if (this.state.user.userType === 'SUPER_ADMIN') {
                const t = await api.get('/tenants');
                const u = await api.get('/users');
                this.setState({
                    stats: {
                        tenants: t.data.length,
                        users: u.data.length,
                        active: t.data.filter(x => x.active).length
                    }
                });
            } else if (this.state.user.userType === 'COMPANY_ADMIN') {
                const u = await api.get('/users');
                this.setState({
                    stats: {
                        users: u.data.length,
                    }
                });
            }
        } catch (e) {
            console.log('Error fetching stats', e);
        }
    };

    renderLaunchPosCard() {
        return (
            <Card className="shadow-sm border-0 h-100 bg-gradient-primary text-white" style={{ background: 'linear-gradient(45deg, #4e54c8, #8f94fb)' }}>
                <Card.Body className="d-flex flex-column justify-content-center align-items-center text-center p-4">
                    <div className="bg-white rounded-circle p-3 mb-3 text-primary" style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <i className="bi bi-cart-fill fs-2"></i>
                    </div>
                    <h4 className="fw-bold mb-2">POS Terminal</h4>
                    <p className="mb-4 opacity-75">Launch the Point of Sale interface to manage orders and sales.</p>
                    <Link to="/pos" className="btn btn-light btn-lg w-100 fw-bold text-primary shadow-sm">
                        <i className="bi bi-box-arrow-up-right me-2"></i> Launch POS
                    </Link>
                </Card.Body>
            </Card>
        );
    }

    renderSuperAdmin() {
        const { stats, chartData } = this.state;
        return (
            <>
                <Row className="mb-4">
                    <Col md={3}>
                        <Card className="text-white bg-primary mb-3 shadow h-100">
                            <Card.Body className="d-flex flex-column justify-content-between">
                                <Card.Title><i className="bi bi-buildings-fill me-2"></i>Total Tenants</Card.Title>
                                <h2 className="display-4 fw-bold">{stats.tenants}</h2>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-success mb-3 shadow h-100">
                            <Card.Body className="d-flex flex-column justify-content-between">
                                <Card.Title><i className="bi bi-people-fill me-2"></i>Total Users</Card.Title>
                                <h2 className="display-4 fw-bold">{stats.users}</h2>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-info mb-3 shadow h-100">
                            <Card.Body className="d-flex flex-column justify-content-between">
                                <Card.Title><i className="bi bi-activity me-2"></i>Active Tenants</Card.Title>
                                <h2 className="display-4 fw-bold">{stats.active}</h2>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        {this.renderLaunchPosCard()}
                    </Col>
                </Row>
                <Card className="shadow-sm border-0">
                    <Card.Body>
                        <Card.Title className="mb-4"><i className="bi bi-bar-chart-fill me-2"></i>System Activity</Card.Title>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="sales" fill="#8884d8" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card.Body>
                </Card>
            </>
        );
    }

    renderCompanyAdmin() {
        const { stats, chartData } = this.state;
        return (
            <>
                <Row className="mb-4">
                    <Col md={3}>
                        <Card className="text-white bg-primary mb-3 shadow border-0 h-100">
                            <Card.Body>
                                <Card.Title><i className="bi bi-people me-2"></i>Employees</Card.Title>
                                <h2 className="display-4">{stats.users}</h2>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-success mb-3 shadow border-0 h-100">
                            <Card.Body>
                                <Card.Title><i className="bi bi-currency-dollar me-2"></i>Today's Sales</Card.Title>
                                <h2 className="display-4">$0</h2>
                                <small>No POS data yet</small>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="text-white bg-secondary mb-3 shadow border-0 h-100">
                            <Card.Body>
                                <Card.Title><i className="bi bi-receipt me-2"></i>Open Orders</Card.Title>
                                <h2 className="display-4">0</h2>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        {this.renderLaunchPosCard()}
                    </Col>
                </Row>
                <Card className="shadow-sm border-0">
                    <Card.Body>
                        <Card.Title className="mb-4"><i className="bi bi-graph-up me-2"></i>Sales Overview (Demo)</Card.Title>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="sales" fill="#82ca9d" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card.Body>
                </Card>
            </>
        );
    }

    renderEmployee() {
        return (
            <Row>
                <Col md={6}>
                    {this.renderLaunchPosCard()}
                </Col>
                <Col md={6}>
                    <Card className="shadow border-0 h-100">
                        <Card.Body>
                            <h4>My Shifts</h4>
                            <p>No shift data available.</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        );
    }

    render() {
        const { user } = this.state;
        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', icon: 'bi-house-door' },
                        { label: 'Dashboard', icon: 'bi-speedometer2' }
                    ]} />

                    <h2 className="mb-2">Hello, {user?.name}</h2>
                    <p className="text-muted mb-4">Welcome to your dashboard. Role: {user?.userType}</p>

                    {user?.userType === 'SUPER_ADMIN' && this.renderSuperAdmin()}
                    {user?.userType === 'COMPANY_ADMIN' && this.renderCompanyAdmin()}
                    {user?.userType === 'EMPLOYEE' && this.renderEmployee()}
                </div>
            </MainLayout>
        );
    }
}

export default Dashboard;

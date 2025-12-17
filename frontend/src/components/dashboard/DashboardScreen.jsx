import React, { Component } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { AuthService } from '../../utils/auth';
import MainLayout from '../layout/MainLayout';
import TenantSelector from './TenantSelector';
import KpiCard from './KpiCard';
import MonthlySalesGraph from './MonthlySalesGraph';
import RankList from './RankList';
import { motion } from 'framer-motion';
import { withTenant } from '../../context/TenantContext';
import { formatCurrency } from '../../utils/currency';

class DashboardScreen extends Component {
    constructor(props) {
        super(props);
        this.state = {
            currentUser: AuthService.getCurrentUser(),
            selectedTenantId: null,
            tenants: [],
            totalTenants: 0,
            activeTenants: 0,
            productCount: 0,
            categoryCount: 0,
            topProducts: [],
            topCategories: [],
            topInternal: [],
            topExternal: [],
            monthlyStats: [],
            year: new Date().getFullYear(),
            loading: true,
            loadingAnalytics: false
        };
    }

    componentDidMount() {
        const { currentUser } = this.state;
        if (currentUser.userType === 'SUPER_ADMIN') {
            this.loadSuperAdminData();
        } else {
            this.setState({ selectedTenantId: currentUser.tenantId }, () => {
                this.loadTenantData(currentUser.tenantId);
            });
        }
    }

    loadSuperAdminData = async () => {
        try {
            const statsRes = await api.get('/tenants/stats');
            const tenantsRes = await api.get('/tenants?size=1000');

            this.setState({
                totalTenants: statsRes.data.totalTenants,
                activeTenants: statsRes.data.activeTenants,
                tenants: tenantsRes.data.content || tenantsRes.data,
                loading: false
            });
        } catch (err) { console.error(err); this.setState({ loading: false }); }
    }

    handleTenantSelect = (tenantId) => {
        this.setState({ selectedTenantId: tenantId });
        if (tenantId) {
            this.loadTenantData(tenantId);
        } else {
            this.setState({
                productCount: 0, categoryCount: 0, topProducts: [],
                topCategories: [], topInternal: [], topExternal: [], monthlyStats: []
            });
        }
    }

    loadTenantData = async (tenantId) => {
        this.setState({ loadingAnalytics: true });
        try {
            const year = this.state.year;
            const [pCount, cCount, tProd, tCat, tInt, tExt, mStats] = await Promise.all([
                api.get(`/products/count?tenantId=${tenantId}`),
                api.get(`/categories/count?tenantId=${tenantId}`),
                api.get(`/orders/top-products?tenantId=${tenantId}`),
                api.get(`/orders/top-categories?tenantId=${tenantId}`),
                api.get(`/orders/top-internal-partners?tenantId=${tenantId}`),
                api.get(`/orders/top-external-partners?tenantId=${tenantId}`),
                api.get(`/orders/monthly-stats?tenantId=${tenantId}&year=${year}`)
            ]);

            const normalize = (list) => list.map(item => {
                const newItem = {};
                Object.keys(item).forEach(k => newItem[k.toLowerCase()] = item[k]);
                return newItem;
            });

            const monthlyStats = normalize(mStats.data).map(d => ({
                month: d.month,
                totalNet: d.totalnet,
                totalTax: d.totaltax,
                totalDiscount: d.totaldiscount
            }));

            this.setState({
                productCount: pCount.data,
                categoryCount: cCount.data,
                topProducts: normalize(tProd.data),
                topCategories: normalize(tCat.data),
                topInternal: normalize(tInt.data),
                topExternal: normalize(tExt.data),
                monthlyStats: monthlyStats,
                loadingAnalytics: false
            });

        } catch (err) {
            console.error(err);
            this.setState({ loadingAnalytics: false });
        }
    }

    handleYearChange = (newYear) => {
        this.setState({ year: newYear }, () => {
            if (this.state.selectedTenantId) this.loadTenantData(this.state.selectedTenantId);
        });
    }

    render() {
        const { currentUser, selectedTenantId, tenants, totalTenants, activeTenants,
            productCount, categoryCount, topProducts, topCategories,
            topInternal, topExternal, monthlyStats, year, loading, loadingAnalytics } = this.state;

        const isSuperAdmin = currentUser.userType === 'SUPER_ADMIN';

        const containerVariants = {
            hidden: { opacity: 0 },
            visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
            }
        };

        return (
            <MainLayout>
                <div className="py-2">
                    <div className="d-flex justify-content-between align-items-end mb-4">
                        <div>
                            <h3 className="fw-bold mb-1">Dashboard</h3>
                            <p className="text-muted mb-0">Overview & Analytics</p>
                        </div>
                    </div>

                    <motion.div variants={containerVariants} initial="hidden" animate="visible">
                        {isSuperAdmin && (
                            <Row className="mb-4 g-4">
                                <Col lg={8}>
                                    <TenantSelector
                                        tenants={tenants}
                                        selectedTenantId={selectedTenantId}
                                        onSelect={this.handleTenantSelect}
                                        loading={loading}
                                    />
                                </Col>
                                <Col lg={2} sm={6}>
                                    <KpiCard title="Total Tenants" value={totalTenants} icon="bi-buildings" color="primary" loading={loading} />
                                </Col>
                                <Col lg={2} sm={6}>
                                    <KpiCard title="Active Tenants" value={activeTenants} icon="bi-check-circle" color="secondary" loading={loading} />
                                </Col>
                            </Row>
                        )}

                        {(selectedTenantId || !isSuperAdmin) && (
                            <>
                                <Row className="mb-4 g-4">
                                    <Col lg={4} md={6}>
                                        <motion.div whileHover={{ scale: 1.02 }} className="h-100">
                                            <Card className="shadow-sm border-0 h-100 bg-gradient-primary text-white" style={{ background: 'linear-gradient(45deg, #4e54c8, #8f94fb)', borderRadius: '16px' }}>
                                                <Card.Body className="d-flex flex-column justify-content-center align-items-center text-center p-4">
                                                    <div className="bg-white rounded-circle p-3 mb-3 text-primary" style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <i className="bi bi-cart-fill fs-2"></i>
                                                    </div>
                                                    <h4 className="fw-bold mb-2">POS Terminal</h4>
                                                    <p className="mb-4 opacity-75">Launch the Point of Sale interface to manage orders and sales.</p>
                                                    <Link to="/pos" className="btn btn-light btn-lg w-100 fw-bold text-primary shadow-sm" style={{ borderRadius: '10px' }}>
                                                        <i className="bi bi-box-arrow-up-right me-2"></i> Launch POS
                                                    </Link>
                                                </Card.Body>
                                            </Card>
                                        </motion.div>
                                    </Col>
                                    <Col lg={4} md={6}>
                                        <KpiCard title="Total Products" value={productCount} icon="bi-box-seam" color="info" loading={loadingAnalytics} />
                                    </Col>
                                    <Col lg={4} md={6}>
                                        <KpiCard title="Total Categories" value={categoryCount} icon="bi-tags" color="warning" loading={loadingAnalytics} />
                                    </Col>
                                </Row>

                                <Row className="mb-4 g-4">
                                    <Col lg={6}>
                                        <RankList
                                            title="Top Selling Products"
                                            items={topProducts}
                                            icon="bi-trophy"
                                            color="primary"
                                            loading={loadingAnalytics}
                                            renderItem={(item) => (
                                                <>
                                                    <td>
                                                        <div className="d-flex align-items-center">
                                                            <div className="bg-light rounded p-1 me-2"><i className="bi bi-box text-muted"></i></div>
                                                            <span className="fw-bold text-dark text-truncate" style={{ maxWidth: '150px' }}>{item.productname}</span>
                                                        </div>
                                                    </td>
                                                    <td className="text-end"><span className="badge border border-primary text-primary bg-transparent fw-bold">{item.totalqty} sold</span></td>
                                                    <td className="text-end fw-bold text-dark">{formatCurrency(item.totalamount, this.props.tenantContext.currency)}</td>
                                                </>
                                            )}
                                        />
                                    </Col>
                                    <Col lg={6}>
                                        <RankList
                                            title="Top Categories"
                                            items={topCategories}
                                            icon="bi-bookmark-star"
                                            color="success"
                                            loading={loadingAnalytics}
                                            renderItem={(item) => (
                                                <>
                                                    <td><span className="fw-bold text-dark">{item.categoryname}</span></td>
                                                    <td className="text-end"><span className="badge border border-success text-success bg-transparent fw-bold px-3">{item.totalqty} items sold</span></td>
                                                </>
                                            )}
                                        />
                                    </Col>
                                </Row>

                                <Row className="mb-4 g-4">
                                    <Col lg={6}>
                                        <RankList
                                            title="Internal Partners"
                                            items={topInternal}
                                            icon="bi-person-badge"
                                            color="info"
                                            loading={loadingAnalytics}
                                            renderItem={(item) => (
                                                <>
                                                    <td><span className="fw-bold text-dark">{item.employeename}</span></td>
                                                    <td className="text-end"><span className="badge border border-info text-info bg-transparent px-3">{item.ordercount} orders</span></td>
                                                </>
                                            )}
                                        />
                                    </Col>
                                    <Col lg={6}>
                                        <RankList
                                            title="External Partners"
                                            items={topExternal}
                                            icon="bi-bicycle"
                                            color="danger"
                                            loading={loadingAnalytics}
                                            renderItem={(item) => (
                                                <>
                                                    <td><span className="fw-bold text-dark">{item.partnername}</span></td>
                                                    <td className="text-end"><span className="badge border border-danger text-danger bg-transparent px-3">{item.ordercount} orders</span></td>
                                                </>
                                            )}
                                        />
                                    </Col>
                                </Row>

                                <Row className="mb-5">
                                    <Col md={12}>
                                        <MonthlySalesGraph
                                            data={monthlyStats}
                                            year={year}
                                            currency={this.props.tenantContext.currency}
                                            onYearChange={this.handleYearChange}
                                            loading={loadingAnalytics}
                                        />
                                    </Col>
                                </Row>
                            </>
                        )}
                    </motion.div>
                </div>
            </MainLayout>
        );
    }
}

export default withTenant(DashboardScreen);

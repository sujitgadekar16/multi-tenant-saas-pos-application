import React, { Component } from 'react';
import { Card, Table, Button, Badge, Spinner, Form, InputGroup, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { withRouter } from '../../utils/withRouter';
import { AuthService } from '../../utils/auth';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTenant } from '../../context/TenantContext';
import { formatCurrency } from '../../utils/currency';

class ExternalPartnerList extends Component {
    constructor(props) {
        super(props);
        this.state = {
            partners: [],
            tenants: [],
            loading: true,
            search: '',
            tenantFilter: null,
            page: 0,
            size: 20,
            totalPages: 0,
            currentUser: AuthService.getCurrentUser()
        };
    }

    componentDidMount() {
        if (this.state.currentUser.userType === 'SUPER_ADMIN') {
            this.fetchTenants();
        }
        this.fetchPartners();
    }

    fetchTenants = async () => {
        try {
            const res = await api.get('/tenants?size=1000');
            const tenantData = res.data.content || res.data;
            this.setState({ tenants: tenantData.map(t => ({ value: t.id, label: t.name })) });
        } catch (e) {
            console.error("Error loading tenants:", e);
        }
    }

    fetchPartners = async () => {
        try {
            const { search, tenantFilter, page, size } = this.state;
            const params = { page, size };

            if (search) params.search = search;
            if (tenantFilter) params.tenantId = tenantFilter.value;

            const { data } = await api.get('/external-partners', { params });
            this.setState({
                partners: data.content || [],
                totalPages: data.totalPages || 0,
                loading: false
            });
        } catch (error) {
            toast.error('Failed to load external partners');
            this.setState({ loading: false });
        }
    };

    handleSearchChange = (e) => this.setState({ search: e.target.value });
    handleSearchSubmit = (e) => {
        e.preventDefault();
        this.setState({ page: 0 }, this.fetchPartners);
    }

    handleTenantFilterChange = (e) => {
        const selectedId = e.target.value;
        const tenant = selectedId ? this.state.tenants.find(t => t.value === parseInt(selectedId)) : null;
        this.setState({ tenantFilter: tenant, page: 0 }, this.fetchPartners);
    }

    handlePageChange = (newPage) => this.setState({ page: newPage }, this.fetchPartners);
    handleEdit = (id) => this.props.router.navigate(`/external-partners/edit/${id}`);
    handleCreate = () => this.props.router.navigate('/external-partners/create');

    formatCharge = (partner) => {
        const { currency } = this.props;
        if (partner.isExtraChargeInPercentage) {
            return `${partner.extraChargePerOrder}%`;
        } else {
            return formatCurrency(partner.extraChargePerOrder, currency);
        }
    }

    render() {
        const { partners, tenants, loading, search, tenantFilter, page, totalPages, currentUser } = this.state;

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'Master Data', icon: 'bi-database' },
                        { label: 'External Partners', icon: 'bi-truck' }
                    ]} />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2><i className="bi bi-truck me-2"></i>External Partners</h2>
                        <Button onClick={this.handleCreate}>
                            <i className="bi bi-plus-lg me-2"></i>Create Partner
                        </Button>
                    </div>

                    <Card className="shadow-sm">
                        <Card.Body>
                            <div className="row mb-3">
                                {currentUser.userType === 'SUPER_ADMIN' && (
                                    <div className="col-md-4 mb-3">
                                        <Form.Label>Filter by Tenant</Form.Label>
                                        <Form.Select value={tenantFilter?.value || ''} onChange={this.handleTenantFilterChange}>
                                            <option value="">All Tenants</option>
                                            {tenants.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                        </Form.Select>
                                    </div>
                                )}
                                <div className={currentUser.userType === 'SUPER_ADMIN' ? 'col-md-8' : 'col-md-12'}>
                                    <Form.Label>Search</Form.Label>
                                    <Form onSubmit={this.handleSearchSubmit}>
                                        <InputGroup>
                                            <Form.Control
                                                type="text"
                                                placeholder="Search by name..."
                                                value={search}
                                                onChange={this.handleSearchChange}
                                            />
                                            <Button type="submit" variant="primary"><i className="bi bi-search"></i></Button>
                                        </InputGroup>
                                    </Form>
                                </div>
                            </div>

                            {loading ? (
                                <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
                            ) : (
                                <div className="table-responsive">
                                    <Table hover>
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                {currentUser.userType === 'SUPER_ADMIN' && <th>Tenant</th>}
                                                <th>Extra Charge</th>
                                                <th>Status</th>
                                                <th>Info</th>
                                                <th className="text-end">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {partners.map(partner => (
                                                <tr key={partner.id}>
                                                    <td className="fw-medium">{partner.name}</td>
                                                    {currentUser.userType === 'SUPER_ADMIN' && (
                                                        <td>{partner.tenantName || <span className="text-muted fst-italic">N/A</span>}</td>
                                                    )}
                                                    <td>
                                                        <Badge bg="info" className="text-dark">
                                                            {this.formatCharge(partner)}
                                                        </Badge>
                                                    </td>
                                                    <td>
                                                        {partner.active ?
                                                            <Badge bg="success">Active</Badge> :
                                                            <Badge bg="secondary">Inactive</Badge>}
                                                    </td>
                                                    <td>
                                                        <OverlayTrigger
                                                            placement="left"
                                                            overlay={
                                                                <Tooltip>
                                                                    <div className="text-start">
                                                                        <strong>Created:</strong><br />
                                                                        {new Date(partner.createdAt).toLocaleString()}<br />
                                                                        By: {partner.createdByName || 'N/A'}
                                                                        {partner.updatedAt && (
                                                                            <>
                                                                                <hr className="my-1" />
                                                                                <strong>Modified:</strong><br />
                                                                                {new Date(partner.updatedAt).toLocaleString()}<br />
                                                                                By: {partner.updatedByName || 'N/A'}
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                </Tooltip>
                                                            }
                                                        >
                                                            <i className="bi bi-info-circle text-primary" style={{ cursor: 'pointer' }}></i>
                                                        </OverlayTrigger>
                                                    </td>
                                                    <td className="text-end">
                                                        <Button variant="outline-primary" size="sm" onClick={() => this.handleEdit(partner.id)} title="Edit">
                                                            <i className="bi bi-pencil"></i>
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {partners.length === 0 && (
                                                <tr><td colSpan="6" className="text-center py-4 text-muted">No external partners found</td></tr>
                                            )}
                                        </tbody>
                                    </Table>
                                </div>
                            )}

                            {!loading && totalPages > 1 && (
                                <div className="d-flex justify-content-between align-items-center mt-3">
                                    <div className="text-muted">Showing page {page + 1} of {totalPages}</div>
                                    <div>
                                        <Button variant="outline-primary" size="sm" className="me-2" disabled={page === 0} onClick={() => this.handlePageChange(page - 1)}>
                                            <i className="bi bi-chevron-left"></i> Previous
                                        </Button>
                                        <Button variant="outline-primary" size="sm" disabled={page >= totalPages - 1} onClick={() => this.handlePageChange(page + 1)}>
                                            Next <i className="bi bi-chevron-right"></i>
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </div>
            </MainLayout>
        );
    }
}

// Wrap with currency context
function ExternalPartnerListWithCurrency(props) {
    const { currency } = useTenant();
    return <ExternalPartnerList {...props} currency={currency} />;
}

export default withRouter(ExternalPartnerListWithCurrency);

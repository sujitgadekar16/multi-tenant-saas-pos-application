import React, { Component } from 'react';
import { Card, Table, Button, Badge, Spinner, Form, InputGroup } from 'react-bootstrap';
import { withRouter } from '../../utils/withRouter';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { toast } from 'react-toastify';

class TenantList extends Component {
    constructor(props) {
        super(props);
        this.state = {
            tenants: [],
            loading: true,
            search: '',
            page: 0,
            size: 10,
            totalPages: 0,
            totalElements: 0
        };
    }

    componentDidMount() {
        this.fetchTenants();
    }

    fetchTenants = async () => {
        try {
            const { search, page, size } = this.state;
            const params = { page, size };
            if (search) {
                params.search = search;
            }
            const { data } = await api.get('/tenants', { params });
            this.setState({
                tenants: data.content || [],
                totalPages: data.totalPages || 0,
                totalElements: data.totalElements || 0,
                loading: false
            });
        } catch (e) {
            toast.error('Failed to load tenants');
            this.setState({ loading: false });
        }
    };

    handleSearchChange = (e) => {
        this.setState({ search: e.target.value });
    }

    handleSearchSubmit = (e) => {
        e.preventDefault();
        this.setState({ page: 0 }, this.fetchTenants);
    }

    handlePageChange = (newPage) => {
        this.setState({ page: newPage }, this.fetchTenants);
    }

    handleEdit = (id) => {
        // For Super Admin editing a tenant, we can reuse the TenantSettings page but allowing name edit, 
        // OR a dedicated Edit page. The prompt implies "Settings Page" for settings and "Tenant Create/Edit" for Super Admin.
        // I'll make a TenantForm for Create/Edit by Super Admin.
        this.props.router.navigate(`/tenants/edit/${id}`);
    };

    handleCreate = () => {
        this.props.router.navigate('/tenants/create');
    };

    render() {
        const { tenants, loading, search, page, totalPages } = this.state;

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'Tenants', icon: 'bi-buildings' }
                    ]} />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>Tenants</h2>
                        <Button onClick={this.handleCreate}>
                            <i className="bi bi-plus-lg me-2"></i>Create Tenant
                        </Button>
                    </div>

                    <Card className="shadow border-0">
                        <Card.Body>
                            <Form onSubmit={this.handleSearchSubmit} className="mb-3">
                                <Form.Label>Search</Form.Label>
                                <InputGroup>
                                    <Form.Control
                                        type="text"
                                        placeholder="Search by name, email, or contact..."
                                        value={search}
                                        onChange={this.handleSearchChange}
                                    />
                                    <Button type="submit" variant="primary">
                                        <i className="bi bi-search"></i>
                                    </Button>
                                </InputGroup>
                            </Form>
                            {loading ? <Spinner animation="border" /> : (
                                <Table hover responsive>
                                    <thead className="bg-light">
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Contact</th>
                                            <th>Address</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tenants.map(t => (
                                            <tr key={t.id}>
                                                <td className="fw-bold">{t.name}</td>
                                                <td>{t.email}</td>
                                                <td>{t.contactNumber}</td>
                                                <td>{t.address}</td>
                                                <td>
                                                    {t.active ? <Badge bg="success">Active</Badge> : <Badge bg="secondary">Inactive</Badge>}
                                                </td>
                                                <td>
                                                    <Button size="sm" variant="outline-primary" onClick={() => this.handleEdit(t.id)} title="Edit">
                                                        <i className="bi bi-pencil"></i>
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            )}

                            {!loading && totalPages > 1 && (
                                <div className="d-flex justify-content-between align-items-center mt-3">
                                    <div className="text-muted">
                                        Showing page {page + 1} of {totalPages}
                                    </div>
                                    <div>
                                        <Button
                                            variant="outline-primary"
                                            size="sm"
                                            className="me-2"
                                            disabled={page === 0}
                                            onClick={() => this.handlePageChange(page - 1)}
                                        >
                                            <i className="bi bi-chevron-left"></i> Previous
                                        </Button>
                                        <Button
                                            variant="outline-primary"
                                            size="sm"
                                            disabled={page >= totalPages - 1}
                                            onClick={() => this.handlePageChange(page + 1)}
                                        >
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

export default withRouter(TenantList);

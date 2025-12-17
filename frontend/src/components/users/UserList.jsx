import React, { Component } from 'react';
import { Card, Table, Button, Badge, Form, Row, Col, InputGroup, Spinner } from 'react-bootstrap';
import Select from 'react-select';
import { withRouter } from '../../utils/withRouter';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { AuthService } from '../../utils/auth';
import { toast } from 'react-toastify';
import ConfirmationModal from '../common/ConfirmationModal';

class UserList extends Component {
    constructor(props) {
        super(props);
        this.state = {
            users: [],
            tenants: [],
            loading: false,
            tenantFilter: null,
            currentUser: AuthService.getCurrentUser(),
            showResetModal: false,
            selectedUserId: null,
            newPassword: '',
            search: '',
            page: 0,
            size: 20,
            totalPages: 0,
            totalElements: 0
        };
    }

    componentDidMount() {
        this.fetchData();
        if (this.state.currentUser.userType === 'SUPER_ADMIN') {
            this.fetchTenants();
        }
    }

    fetchData = async () => {
        this.setState({ loading: true });
        try {
            const { tenantFilter, search, page, size } = this.state;
            let params = { page, size };

            if (search) {
                params.search = search;
            }

            if (tenantFilter) {
                params.tenantId = tenantFilter.value;
            }

            const response = await api.get('/users', { params });
            this.setState({
                users: response.data.content || [],
                totalPages: response.data.totalPages || 0,
                totalElements: response.data.totalElements || 0
            });
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            this.setState({ loading: false });
        }
    };

    fetchTenants = async () => {
        try {
            const res = await api.get('/tenants', { params: { page: 0, size: 1000 } });
            const tenantList = res.data.content || res.data;
            const options = tenantList.map(t => ({ value: t.id, label: t.name }));
            this.setState({ tenants: options });
        } catch (e) { console.error(e); }
    }

    handleTenantChange = (option) => {
        this.setState({ tenantFilter: option }, this.fetchData);
    }

    handleCreate = () => {
        this.props.router.navigate('/users/create');
    }

    handleEdit = (id) => {
        this.props.router.navigate(`/users/edit/${id}`);
    }

    openResetPassword = (id) => {
        this.setState({ showResetModal: true, selectedUserId: id, newPassword: '' });
    }

    handleResetPassword = async () => {
        if (!this.state.newPassword) {
            toast.warning("Password cannot be empty");
            return;
        }
        try {
            await api.put(`/users/${this.state.selectedUserId}/reset-password`, { password: this.state.newPassword });
            toast.success("Password reset successfully");
            this.setState({ showResetModal: false, selectedUserId: null, newPassword: '' });
        } catch (e) {
            toast.error("Failed to reset password");
        }
    }

    handleSearchChange = (e) => {
        this.setState({ search: e.target.value });
    }

    handleSearchSubmit = (e) => {
        e.preventDefault();
        this.setState({ page: 0 }, this.fetchData);
    }

    handlePageChange = (newPage) => {
        this.setState({ page: newPage }, this.fetchData);
    }

    render() {
        const { users, tenants, loading, currentUser, showResetModal, newPassword, search, page, totalPages } = this.state;

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'Users', icon: 'bi-people' }
                    ]} />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h2 className="mb-1">Users</h2>
                            <p className="text-muted mb-0">Manage system users</p>
                        </div>
                        <Button onClick={this.handleCreate} className="fw-bold shadow-sm">
                            <i className="bi bi-plus-lg me-2"></i>Create User
                        </Button>
                    </div>

                    <Card className="shadow-sm border-0 mb-4">
                        <Card.Body>
                            <Row className="mb-3">
                                {currentUser.userType === 'SUPER_ADMIN' && (
                                    <Col md={4}>
                                        <Form.Label>Filter by Tenant</Form.Label>
                                        <Select
                                            options={tenants}
                                            isClearable
                                            onChange={this.handleTenantChange}
                                            placeholder="All Tenants"
                                        />
                                    </Col>
                                )}
                                <Col md={currentUser.userType === 'SUPER_ADMIN' ? 8 : 12}>
                                    <Form.Label>Search</Form.Label>
                                    <Form onSubmit={this.handleSearchSubmit}>
                                        <InputGroup>
                                            <Form.Control
                                                type="text"
                                                placeholder="Search by name or email..."
                                                value={search}
                                                onChange={this.handleSearchChange}
                                            />
                                            <Button type="submit" variant="primary">
                                                <i className="bi bi-search"></i>
                                            </Button>
                                        </InputGroup>
                                    </Form>
                                </Col>
                            </Row>

                            {loading ? (
                                <div className="text-center py-5">
                                    <Spinner animation="border" variant="primary" />
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <Table hover className="align-middle">
                                        <thead className="bg-light">
                                            <tr>
                                                <th className="border-0">Name</th>
                                                <th className="border-0">Email</th>
                                                <th className="border-0">Role</th>
                                                {currentUser.userType === 'SUPER_ADMIN' && <th className="border-0">Tenant</th>}
                                                <th className="border-0">Status</th>
                                                <th className="border-0 text-end">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map(user => (
                                                <tr key={user.id}>
                                                    <td className="fw-medium">{user.name}</td>
                                                    <td>{user.email}</td>
                                                    <td><Badge bg="info" className="text-dark">{user.userType}</Badge></td>
                                                    {currentUser.userType === 'SUPER_ADMIN' && (
                                                        <td>{user.tenantName || <span className="text-muted fst-italic">N/A</span>}</td>
                                                    )}
                                                    <td>
                                                        {user.active ?
                                                            <Badge bg="success">Active</Badge> :
                                                            <Badge bg="secondary">Inactive</Badge>}
                                                    </td>
                                                    <td className="text-end">
                                                        <Button variant="outline-primary" size="sm" className="me-2" onClick={() => this.handleEdit(user.id)} title="Edit">
                                                            <i className="bi bi-pencil"></i>
                                                        </Button>
                                                        <Button variant="outline-secondary" size="sm" onClick={() => this.openResetPassword(user.id)} title="Reset Password">
                                                            <i className="bi bi-key"></i>
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {users.length === 0 && (
                                                <tr>
                                                    <td colSpan="6" className="text-center py-4 text-muted">No users found</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </Table>
                                </div>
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

                    <ConfirmationModal
                        show={showResetModal}
                        title="Reset Password"
                        message={
                            <Form.Group>
                                <Form.Label>Enter New Password</Form.Label>
                                <Form.Control
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => this.setState({ newPassword: e.target.value })}
                                />
                            </Form.Group>
                        }
                        onConfirm={this.handleResetPassword}
                        onHide={() => this.setState({ showResetModal: false })}
                    />
                </div>
            </MainLayout>
        );
    }
}

export default withRouter(UserList);

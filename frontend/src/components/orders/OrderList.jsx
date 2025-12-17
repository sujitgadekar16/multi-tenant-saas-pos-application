import React, { Component } from 'react';
import { Card, Table, Button, Form, Row, Col, Badge, Modal } from 'react-bootstrap';
import Select from 'react-select';
import api from '../../services/api';
import { toast } from 'react-toastify';
import Breadcrumbs from '../common/Breadcrumbs';
import BillModal from '../pos/BillModal';
import MainLayout from '../layout/MainLayout';
import { AuthService } from '../../utils/auth';

class OrderList extends Component {
    constructor(props) {
        super(props);
        this.state = {
            orders: [],
            tenants: [],
            selectedTenant: null,
            search: '',
            statusFilter: '',
            page: 0,
            totalPages: 0,
            totalElements: 0,
            loading: false,
            currentUser: AuthService.getCurrentUser(),

            // View Bill State
            showBillModal: false,
            selectedOrder: null,
            selectedOrderItems: [],

            // Status Update State
            showStatusModal: false,
            orderToUpdate: null,
            newStatus: '',
            updatingStatus: false
        };
    }

    componentDidMount() {
        this.loadTenants();
        this.loadOrders();
    }

    loadTenants = async () => {
        const { currentUser } = this.state;
        if (currentUser && currentUser.userType === 'SUPER_ADMIN') {
            try {
                const { data } = await api.get('/tenants?size=1000');
                const tenantData = data.content || data;
                const options = tenantData.map(t => ({ value: t.id, label: t.name }));
                this.setState({ tenants: options });
            } catch (error) {
                console.error(error);
            }
        }
    }

    loadOrders = async () => {
        this.setState({ loading: true });
        const { selectedTenant, statusFilter, search, page, currentUser } = this.state;

        let tenantId = currentUser ? currentUser.tenantId : null;
        if (currentUser && currentUser.userType === 'SUPER_ADMIN' && selectedTenant) {
            tenantId = selectedTenant.value;
        }

        try {
            const params = {
                tenantId: tenantId,
                status: statusFilter || null,
                search: search || null,
                page: page,
                size: 10
            };

            const { data } = await api.get('/orders', { params });
            this.setState({
                orders: data.content,
                totalPages: data.totalPages,
                totalElements: data.totalElements,
                loading: false
            });
        } catch (error) {
            console.error(error);
            toast.error('Failed to load orders');
            this.setState({ loading: false });
        }
    }

    handleSearch = (e) => {
        e.preventDefault();
        this.setState({ page: 0 }, this.loadOrders);
    }

    handleViewBill = async (order) => {
        try {
            const { data } = await api.get(`/orders/${order.id}/items`);
            this.setState({
                selectedOrder: order,
                selectedOrderItems: data,
                showBillModal: true
            });
        } catch (error) {
            toast.error('Failed to load order items');
        }
    }

    handleEditStatus = (order) => {
        this.setState({
            orderToUpdate: order,
            newStatus: order.status,
            showStatusModal: true
        });
    }

    confirmStatusUpdate = async () => {
        const { orderToUpdate, newStatus } = this.state;
        if (!newStatus) return;

        this.setState({ updatingStatus: true });
        try {
            await api.patch(`/orders/${orderToUpdate.id}/status`, { status: newStatus });
            toast.success('Order status updated');
            this.setState({ showStatusModal: false, orderToUpdate: null });
            this.loadOrders();
        } catch (error) {
            toast.error('Failed to update status');
        } finally {
            this.setState({ updatingStatus: false });
        }
    }

    renderStatusBadge(status) {
        const variants = {
            'PLACED': 'primary',
            'PAID': 'success',
            'COMPLETED': 'success',
            'CANCELLED': 'danger'
        };
        return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>;
    }

    render() {
        const {
            orders, tenants, selectedTenant, search, statusFilter, page, totalPages, loading, currentUser,
            showBillModal, selectedOrder, selectedOrderItems,
            showStatusModal, orderToUpdate, newStatus, updatingStatus
        } = this.state;

        const canEditStatus = currentUser && ['SUPER_ADMIN', 'COMPANY_ADMIN'].includes(currentUser.userType);
        const isSuperAdmin = currentUser && currentUser.userType === 'SUPER_ADMIN';

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs
                        items={[
                            { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                            { label: 'Orders', icon: 'bi-receipt' }
                        ]}
                    />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>Order Management</h2>
                    </div>

                    <Card className="shadow-sm">
                        <Card.Body>
                            {/* Filter Section within Card Body for Consistent Theme */}
                            <Form onSubmit={this.handleSearch} className="mb-4">
                                <Row className="g-3">
                                    {/* Tenant Filter (Super Admin) */}
                                    {isSuperAdmin && (
                                        <Col md={3}>
                                            <Form.Label>Filter by Tenant</Form.Label>
                                            <Select
                                                options={tenants}
                                                value={selectedTenant}
                                                onChange={opt => this.setState({ selectedTenant: opt, page: 0 }, this.loadOrders)}
                                                placeholder="All Tenants"
                                                isClearable
                                                classNamePrefix="react-select"
                                            />
                                        </Col>
                                    )}

                                    {/* Status Filter */}
                                    <Col md={isSuperAdmin ? 2 : 3}>
                                        <Form.Label>Filter by Status</Form.Label>
                                        <Form.Select
                                            value={statusFilter}
                                            onChange={(e) => this.setState({ statusFilter: e.target.value, page: 0 }, this.loadOrders)}
                                        >
                                            <option value="">All Statutes</option>
                                            <option value="PLACED">Placed</option>
                                            <option value="PAID">Paid</option>
                                            <option value="CANCELLED">Cancelled</option>
                                        </Form.Select>
                                    </Col>

                                    {/* Search Bar - Takes remaining space */}
                                    <Col xs={12} md={true}>
                                        <Form.Label>Search</Form.Label>
                                        <div className="input-group">
                                            <Form.Control
                                                type="text"
                                                placeholder="Search by order #, customer name or phone..."
                                                value={search}
                                                onChange={(e) => this.setState({ search: e.target.value })}
                                            />
                                            <Button type="submit" variant="primary">
                                                <i className="bi bi-search"></i>
                                            </Button>
                                        </div>
                                    </Col>
                                </Row>
                            </Form>

                            {/* Table */}
                            <div className="table-responsive">
                                <Table hover>
                                    <thead>
                                        <tr>
                                            <th>Order #</th>
                                            <th>Date</th>
                                            <th>Customer</th>
                                            <th>Amount</th>
                                            <th>Type</th>
                                            <th>Status</th>
                                            <th className="text-end">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan="7" className="text-center py-5">
                                                    <div className="spinner-border text-primary" role="status">
                                                        <span className="visually-hidden">Loading...</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : orders.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="text-center py-5 text-muted">No orders found</td>
                                            </tr>
                                        ) : (
                                            orders.map(order => (
                                                <tr key={order.id}>
                                                    <td className="fw-medium">#{order.orderNumber}</td>
                                                    <td>
                                                        <div>{new Date(order.orderTime).toLocaleDateString()}</div>
                                                        <small className="text-muted">{new Date(order.orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                                                    </td>
                                                    <td>
                                                        <div className="fw-medium">{order.customerName || 'Walk-in Customer'}</div>
                                                        {order.customerPhone && <small className="text-muted">{order.customerPhone}</small>}
                                                    </td>
                                                    <td className="fw-bold">₹{order.netAmount.toFixed(2)}</td>
                                                    <td>
                                                        <Badge bg="info" className="text-dark bg-opacity-25">
                                                            {(order.cartType || '').replace('_', ' ')}
                                                        </Badge>
                                                    </td>
                                                    <td>{this.renderStatusBadge(order.status)}</td>
                                                    <td className="text-end">
                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            className="me-2"
                                                            onClick={() => this.handleViewBill(order)}
                                                            title="View Bill"
                                                        >
                                                            <i className="bi bi-receipt"></i>
                                                        </Button>

                                                        {canEditStatus && (
                                                            <Button
                                                                variant="outline-primary"
                                                                size="sm"
                                                                onClick={() => this.handleEditStatus(order)}
                                                                title="Update Status"
                                                            >
                                                                <i className="bi bi-pencil-square"></i>
                                                            </Button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {!loading && totalPages > 1 && (
                                <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                                    <div className="text-muted small">
                                        Showing page {page + 1} of {totalPages}
                                    </div>
                                    <div>
                                        <Button
                                            variant="outline-primary"
                                            size="sm"
                                            className="me-2"
                                            disabled={page === 0}
                                            onClick={() => this.setState({ page: page - 1 }, this.loadOrders)}
                                        >
                                            <i className="bi bi-chevron-left"></i> Previous
                                        </Button>
                                        <Button
                                            variant="outline-primary"
                                            size="sm"
                                            disabled={page >= totalPages - 1}
                                            onClick={() => this.setState({ page: page + 1 }, this.loadOrders)}
                                        >
                                            Next <i className="bi bi-chevron-right"></i>
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </Card.Body>
                    </Card>

                    {/* View Bill Modal */}
                    <BillModal
                        show={showBillModal}
                        onHide={() => this.setState({ showBillModal: false })}
                        order={selectedOrder}
                        items={selectedOrderItems}
                        tenantId={selectedOrder ? selectedOrder.tenantId : null}
                    />

                    {/* Status Update Modal */}
                    <Modal show={showStatusModal} onHide={() => this.setState({ showStatusModal: false })} centered>
                        <Modal.Header closeButton>
                            <Modal.Title>Update Order Status</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                            <Form.Group>
                                <Form.Label>Select New Status</Form.Label>
                                <Form.Select
                                    value={newStatus}
                                    onChange={(e) => this.setState({ newStatus: e.target.value })}
                                >
                                    <option value="PLACED">PLACED</option>
                                    <option value="PAID">PAID</option>
                                    <option value="CANCELLED">CANCELLED</option>
                                </Form.Select>
                            </Form.Group>
                        </Modal.Body>
                        <Modal.Footer>
                            <Button variant="secondary" onClick={() => this.setState({ showStatusModal: false })}>
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                onClick={this.confirmStatusUpdate}
                                disabled={updatingStatus}
                            >
                                {updatingStatus ? 'Updating...' : 'Update Status'}
                            </Button>
                        </Modal.Footer>
                    </Modal>
                </div>
            </MainLayout>
        );
    }
}

export default OrderList;

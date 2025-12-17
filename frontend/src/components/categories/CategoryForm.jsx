import React, { Component } from 'react';
import { Card, Form, Button, Spinner } from 'react-bootstrap';
import { withRouter } from '../../utils/withRouter';
import { AuthService } from '../../utils/auth';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { toast } from 'react-toastify';

class CategoryForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            name: '',
            description: '',
            tenantId: null,
            active: true,
            tenants: [],
            loading: false,
            isEdit: false,
            currentUser: AuthService.getCurrentUser()
        };
    }

    async componentDidMount() {
        const { id } = this.props.router.params;

        if (this.state.currentUser.userType === 'SUPER_ADMIN') {
            await this.fetchTenants();
        } else {
            this.setState({ tenantId: this.state.currentUser.tenantId });
        }

        if (id) {
            this.setState({ isEdit: true });
            await this.fetchCategory(id);
        } else {
            this.setState({ loading: false });
        }
    }

    fetchTenants = async () => {
        try {
            const res = await api.get('/tenants?size=1000');
            const tenantData = res.data.content || res.data;
            this.setState({ tenants: tenantData.map(t => ({ value: t.id, label: t.name })) });
        } catch (e) {
            toast.error("Could not load tenants");
        }
    }

    fetchCategory = async (id) => {
        try {
            const { data } = await api.get('/categories/' + id);
            this.setState({
                name: data.name,
                description: data.description || '',
                tenantId: data.tenantId,
                active: data.active,
                loading: false
            });
        } catch (e) {
            toast.error("Failed to load category");
            this.props.router.navigate('/categories');
        }
    }

    handleSubmit = async (e) => {
        e.preventDefault();

        if (!this.state.name.trim()) {
            toast.warning("Category name is required");
            return;
        }

        if (this.state.currentUser.userType === 'SUPER_ADMIN' && !this.state.tenantId) {
            toast.warning("Please select a tenant");
            return;
        }

        this.setState({ loading: true });

        const categoryData = {
            name: this.state.name.trim(),
            description: this.state.description.trim(),
            tenantId: this.state.tenantId,
            active: this.state.active
        };

        try {
            const { id } = this.props.router.params;
            if (id) {
                await api.put(`/categories/${id}`, categoryData);
                toast.success("Category updated successfully");
            } else {
                await api.post('/categories', categoryData);
                toast.success("Category created successfully");
            }
            this.props.router.navigate('/categories');
        } catch (error) {
            const message = error.response?.data || "Failed to save category";
            toast.error(message);
            this.setState({ loading: false });
        }
    }

    handleCancel = () => {
        this.props.router.navigate('/categories');
    }

    render() {
        const { name, description, tenantId, active, tenants, loading, isEdit, currentUser } = this.state;

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'Categories', link: '/categories', icon: 'bi-tags' },
                        { label: isEdit ? 'Edit Category' : 'Create Category', icon: isEdit ? 'bi-pencil-square' : 'bi-plus-circle' }
                    ]} />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>
                            <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                            {isEdit ? 'Edit Category' : 'Create Category'}
                        </h2>
                        <Button variant="outline-secondary" onClick={this.handleCancel}>
                            <i className="bi bi-arrow-left me-2"></i>
                            Back to List
                        </Button>
                    </div>

                    <Card className="shadow-sm">
                        <Card.Body>
                            {loading && !isEdit ? (
                                <div className="text-center py-5">
                                    <Spinner animation="border" variant="primary" />
                                </div>
                            ) : (
                                <Form onSubmit={this.handleSubmit}>
                                    {currentUser.userType === 'SUPER_ADMIN' && (
                                        <Form.Group className="mb-3">
                                            <Form.Label>Tenant <span className="text-danger">*</span></Form.Label>
                                            <Form.Select
                                                value={tenantId || ''}
                                                onChange={(e) => this.setState({ tenantId: parseInt(e.target.value) })}
                                                required
                                                disabled={isEdit}
                                            >
                                                <option value="">Select Tenant</option>
                                                {tenants.map(t => (
                                                    <option key={t.value} value={t.value}>{t.label}</option>
                                                ))}
                                            </Form.Select>
                                            {isEdit && <Form.Text className="text-muted">Tenant cannot be changed</Form.Text>}
                                        </Form.Group>
                                    )}

                                    <Form.Group className="mb-3">
                                        <Form.Label>Category Name <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={name}
                                            onChange={(e) => this.setState({ name: e.target.value })}
                                            placeholder="Enter category name"
                                            required
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Description</Form.Label>
                                        <Form.Control
                                            as="textarea"
                                            rows={3}
                                            value={description}
                                            onChange={(e) => this.setState({ description: e.target.value })}
                                            placeholder="Enter category description (optional)"
                                        />
                                    </Form.Group>

                                    {isEdit && (
                                        <Form.Group className="mb-3">
                                            <Form.Check
                                                type="checkbox"
                                                label="Active"
                                                checked={active}
                                                onChange={(e) => this.setState({ active: e.target.checked })}
                                            />
                                        </Form.Group>
                                    )}

                                    <div className="d-flex gap-2">
                                        <Button variant="primary" type="submit" disabled={loading}>
                                            {loading ? (
                                                <>
                                                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <i className={`bi ${isEdit ? 'bi-check-circle' : 'bi-plus-circle'} me-2`}></i>
                                                    {isEdit ? 'Update' : 'Create'} Category
                                                </>
                                            )}
                                        </Button>
                                        <Button variant="secondary" onClick={this.handleCancel} disabled={loading}>
                                            <i className="bi bi-x-circle me-2"></i>
                                            Cancel
                                        </Button>
                                    </div>
                                </Form>
                            )}
                        </Card.Body>
                    </Card>
                </div>
            </MainLayout>
        );
    }
}

export default withRouter(CategoryForm);

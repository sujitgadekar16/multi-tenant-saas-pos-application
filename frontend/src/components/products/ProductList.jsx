import React, { Component } from 'react';
import { Card, Table, Button, Badge, Spinner, Form, InputGroup, Image, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { withRouter } from '../../utils/withRouter';
import { AuthService } from '../../utils/auth';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTenant } from '../../context/TenantContext';

class ProductList extends Component {
    constructor(props) {
        super(props);
        this.state = {
            products: [],
            tenants: [],
            categories: [],
            loading: true,
            search: '',
            tenantFilter: null,
            categoryFilter: null,
            page: 0,
            size: 20,
            totalPages: 0,
            totalElements: 0,
            currentUser: AuthService.getCurrentUser()
        };
    }

    componentDidMount() {
        if (this.state.currentUser.userType === 'SUPER_ADMIN') {
            this.fetchTenants();
        }
        this.fetchCategories();
        this.fetchProducts();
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

    fetchCategories = async () => {
        try {
            const res = await api.get('/categories?size=1000');
            const categoryData = res.data.content || res.data;
            this.setState({ categories: categoryData.map(c => ({ value: c.id, label: c.name })) });
        } catch (e) {
            console.error("Error loading categories:", e);
        }
    }

    fetchProducts = async () => {
        try {
            const { search, tenantFilter, categoryFilter, page, size } = this.state;
            const params = { page, size };

            if (search) {
                params.search = search;
            }

            if (tenantFilter) {
                params.tenantId = tenantFilter.value;
            }

            if (categoryFilter) {
                params.categoryId = categoryFilter.value;
            }

            const { data } = await api.get('/products', { params });
            this.setState({
                products: data.content || [],
                totalPages: data.totalPages || 0,
                totalElements: data.totalElements || 0,
                loading: false
            });
        } catch (error) {
            toast.error('Failed to load products');
            this.setState({ loading: false });
        }
    };

    handleSearchChange = (e) => {
        this.setState({ search: e.target.value });
    }

    handleSearchSubmit = (e) => {
        e.preventDefault();
        this.setState({ page: 0 }, this.fetchProducts);
    }

    handleTenantFilterChange = (e) => {
        const selectedId = e.target.value;
        const tenant = selectedId ? this.state.tenants.find(t => t.value === parseInt(selectedId)) : null;
        this.setState({ tenantFilter: tenant, page: 0 }, this.fetchProducts);
    }

    handleCategoryFilterChange = (e) => {
        const selectedId = e.target.value;
        const category = selectedId ? this.state.categories.find(c => c.value === parseInt(selectedId)) : null;
        this.setState({ categoryFilter: category, page: 0 }, this.fetchProducts);
    }

    handlePageChange = (newPage) => {
        this.setState({ page: newPage }, this.fetchProducts);
    }

    handleEdit = (id) => {
        this.props.router.navigate(`/products/edit/${id}`);
    };

    handleCreate = () => {
        this.props.router.navigate('/products/create');
    };

    formatCurrency = (amount) => {
        const { currency } = this.props;
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency || 'INR'
        }).format(amount || 0);
    }

    render() {
        const { products, tenants, categories, loading, search, tenantFilter, categoryFilter, page, totalPages, currentUser } = this.state;

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'Products', icon: 'bi-basket' }
                    ]} />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>Products</h2>
                        <Button onClick={this.handleCreate}>
                            <i className="bi bi-plus-lg me-2"></i>Create Product
                        </Button>
                    </div>

                    <Card className="shadow-sm">
                        <Card.Body>
                            <div className="row mb-3">
                                {currentUser.userType === 'SUPER_ADMIN' && (
                                    <div className="col-md-3 mb-3">
                                        <Form.Label>Filter by Tenant</Form.Label>
                                        <Form.Select
                                            value={tenantFilter?.value || ''}
                                            onChange={this.handleTenantFilterChange}
                                        >
                                            <option value="">All Tenants</option>
                                            {tenants.map(t => (
                                                <option key={t.value} value={t.value}>{t.label}</option>
                                            ))}
                                        </Form.Select>
                                    </div>
                                )}
                                <div className="col-md-3 mb-3">
                                    <Form.Label>Filter by Category</Form.Label>
                                    <Form.Select
                                        value={categoryFilter?.value || ''}
                                        onChange={this.handleCategoryFilterChange}
                                    >
                                        <option value="">All Categories</option>
                                        {categories.map(c => (
                                            <option key={c.value} value={c.value}>{c.label}</option>
                                        ))}
                                    </Form.Select>
                                </div>
                                <div className={currentUser.userType === 'SUPER_ADMIN' ? 'col-md-6' : 'col-md-9'}>
                                    <Form.Label>Search</Form.Label>
                                    <Form onSubmit={this.handleSearchSubmit}>
                                        <InputGroup>
                                            <Form.Control
                                                type="text"
                                                placeholder="Search by name or description..."
                                                value={search}
                                                onChange={this.handleSearchChange}
                                            />
                                            <Button type="submit" variant="primary">
                                                <i className="bi bi-search"></i>
                                            </Button>
                                        </InputGroup>
                                    </Form>
                                </div>
                            </div>

                            {loading ? (
                                <div className="text-center py-5">
                                    <Spinner animation="border" variant="primary" />
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <Table hover>
                                        <thead>
                                            <tr>
                                                <th>Image</th>
                                                <th>Name</th>
                                                <th>Category</th>
                                                {currentUser.userType === 'SUPER_ADMIN' && <th>Tenant</th>}
                                                <th>Purchase Price</th>
                                                <th>Selling Price</th>
                                                <th>Margin</th>
                                                <th>Status</th>
                                                <th>Info</th>
                                                <th className="text-end">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {products.map(product => (
                                                <tr key={product.id}>
                                                    <td>
                                                        {product.productImage ? (
                                                            <Image
                                                                src={`${api.defaults.baseURL}/products/${product.id}/image`}
                                                                alt={product.name}
                                                                rounded
                                                                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                                            />
                                                        ) : (
                                                            <div className="bg-secondary rounded d-flex align-items-center justify-content-center"
                                                                style={{ width: '50px', height: '50px' }}>
                                                                <i className="bi bi-image text-white"></i>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="fw-medium">{product.name}</td>
                                                    <td>{product.categoryName || <span className="text-muted fst-italic">N/A</span>}</td>
                                                    {currentUser.userType === 'SUPER_ADMIN' && (
                                                        <td>{product.tenantName || <span className="text-muted fst-italic">N/A</span>}</td>
                                                    )}
                                                    <td>{this.formatCurrency(product.purchasePrice)}</td>
                                                    <td>{this.formatCurrency(product.sellingPrice)}</td>
                                                    <td>
                                                        <Badge bg={product.margin >= 0 ? 'success' : 'danger'}>
                                                            {this.formatCurrency(product.margin)}
                                                        </Badge>
                                                    </td>
                                                    <td>
                                                        {product.isActive ?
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
                                                                        {new Date(product.createdAt).toLocaleString()}<br />
                                                                        By: {product.createdByName || 'N/A'}
                                                                        {product.updatedAt && (
                                                                            <>
                                                                                <hr className="my-1" />
                                                                                <strong>Modified:</strong><br />
                                                                                {new Date(product.updatedAt).toLocaleString()}<br />
                                                                                By: {product.updatedByName || 'N/A'}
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
                                                        <Button variant="outline-primary" size="sm" onClick={() => this.handleEdit(product.id)} title="Edit">
                                                            <i className="bi bi-pencil"></i>
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {products.length === 0 && (
                                                <tr>
                                                    <td colSpan="10" className="text-center py-4 text-muted">No products found</td>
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
                </div>
            </MainLayout>
        );
    }
}

// Wrap with currency context
function ProductListWithCurrency(props) {
    const { currency } = useTenant();
    return <ProductList {...props} currency={currency} />;
}

export default withRouter(ProductListWithCurrency);

import React, { Component } from 'react';
import { Card, Form, Button, Spinner, Image } from 'react-bootstrap';
import { withRouter } from '../../utils/withRouter';
import { AuthService } from '../../utils/auth';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTenant } from '../../context/TenantContext';
import { formatCurrency } from '../../utils/currency';

class ProductForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            categoryId: '',
            name: '',
            description: '',
            purchasePrice: '',
            sellingPrice: '',
            tenantId: null,
            isActive: true,
            productImage: null,
            imagePreview: null,
            existingImage: null,
            tenants: [],
            categories: [],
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
            await this.fetchCategories(this.state.currentUser.tenantId);
        }

        if (id) {
            this.setState({ isEdit: true });
            await this.fetchProduct(id);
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

    fetchCategories = async (tenantId) => {
        try {
            const params = { size: 1000 };
            if (tenantId) {
                params.tenantId = tenantId;
            }
            const res = await api.get('/categories', { params });
            const categoryData = res.data.content || res.data;
            this.setState({ categories: categoryData.map(c => ({ value: c.id, label: c.name })) });
        } catch (e) {
            toast.error("Could not load categories");
        }
    }

    fetchProduct = async (id) => {
        try {
            const { data } = await api.get('/products/' + id);
            this.setState({
                categoryId: data.categoryId,
                name: data.name,
                description: data.description || '',
                purchasePrice: data.purchasePrice,
                sellingPrice: data.sellingPrice,
                tenantId: data.tenantId,
                isActive: data.isActive,
                existingImage: data.productImage,
                loading: false
            });

            if (this.state.currentUser.userType === 'SUPER_ADMIN') {
                await this.fetchCategories(data.tenantId);
            }
        } catch (e) {
            toast.error("Failed to load product");
            this.props.router.navigate('/products');
        }
    }

    handleTenantChange = (e) => {
        const tenantId = parseInt(e.target.value);
        this.setState({ tenantId, categoryId: '', categories: [] });
        if (tenantId) {
            this.fetchCategories(tenantId);
        }
    }

    handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            this.setState({
                productImage: file,
                imagePreview: URL.createObjectURL(file)
            });
        }
    }

    handleSubmit = async (e) => {
        e.preventDefault();

        if (!this.state.name.trim()) {
            toast.warning("Product name is required");
            return;
        }

        if (!this.state.categoryId) {
            toast.warning("Please select a category");
            return;
        }

        if (this.state.currentUser.userType === 'SUPER_ADMIN' && !this.state.tenantId) {
            toast.warning("Please select a tenant");
            return;
        }

        if (!this.state.purchasePrice || parseFloat(this.state.purchasePrice) < 0) {
            toast.warning("Please enter a valid purchase price");
            return;
        }

        if (!this.state.sellingPrice || parseFloat(this.state.sellingPrice) < 0) {
            toast.warning("Please enter a valid selling price");
            return;
        }

        this.setState({ loading: true });

        const productData = {
            categoryId: this.state.categoryId,
            name: this.state.name.trim(),
            description: this.state.description.trim(),
            purchasePrice: parseFloat(this.state.purchasePrice),
            sellingPrice: parseFloat(this.state.sellingPrice),
            tenantId: this.state.tenantId,
            isActive: this.state.isActive
        };

        const formData = new FormData();
        formData.append('product', JSON.stringify(productData));
        if (this.state.productImage) {
            formData.append('image', this.state.productImage);
        }

        try {
            const { id } = this.props.router.params;
            if (id) {
                await api.put(`/products/${id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success("Product updated successfully");
            } else {
                await api.post('/products', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success("Product created successfully");
            }
            this.props.router.navigate('/products');
        } catch (error) {
            const message = error.response?.data || "Failed to save product";
            toast.error(message);
            this.setState({ loading: false });
        }
    }

    handleCancel = () => {
        this.props.router.navigate('/products');
    }

    render() {
        const { categoryId, name, description, purchasePrice, sellingPrice, tenantId, isActive,
            imagePreview, existingImage, tenants, categories, loading, isEdit, currentUser } = this.state;

        const margin = (parseFloat(sellingPrice) || 0) - (parseFloat(purchasePrice) || 0);

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'Products', link: '/products', icon: 'bi-basket' },
                        { label: isEdit ? 'Edit Product' : 'Create Product', icon: isEdit ? 'bi-pencil-square' : 'bi-plus-circle' }
                    ]} />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>
                            <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                            {isEdit ? 'Edit Product' : 'Create Product'}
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
                                    <div className="row">
                                        <div className="col-md-8">
                                            {currentUser.userType === 'SUPER_ADMIN' && (
                                                <Form.Group className="mb-3">
                                                    <Form.Label>Tenant <span className="text-danger">*</span></Form.Label>
                                                    <Form.Select
                                                        value={tenantId || ''}
                                                        onChange={this.handleTenantChange}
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
                                                <Form.Label>Category <span className="text-danger">*</span></Form.Label>
                                                <Form.Select
                                                    value={categoryId}
                                                    onChange={(e) => this.setState({ categoryId: parseInt(e.target.value) })}
                                                    required
                                                >
                                                    <option value="">Select Category</option>
                                                    {categories.map(c => (
                                                        <option key={c.value} value={c.value}>{c.label}</option>
                                                    ))}
                                                </Form.Select>
                                            </Form.Group>

                                            <Form.Group className="mb-3">
                                                <Form.Label>Product Name <span className="text-danger">*</span></Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={name}
                                                    onChange={(e) => this.setState({ name: e.target.value })}
                                                    placeholder="Enter product name"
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
                                                    placeholder="Enter product description (optional)"
                                                />
                                            </Form.Group>

                                            <div className="row">
                                                <div className="col-md-6">
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Purchase Price ({this.props.currency}) <span className="text-danger">*</span></Form.Label>
                                                        <Form.Control
                                                            type="number"
                                                            step="0.01"
                                                            min="0"
                                                            value={purchasePrice}
                                                            onChange={(e) => this.setState({ purchasePrice: e.target.value })}
                                                            placeholder="0.00"
                                                            required
                                                        />
                                                    </Form.Group>
                                                </div>
                                                <div className="col-md-6">
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Selling Price ({this.props.currency}) <span className="text-danger">*</span></Form.Label>
                                                        <Form.Control
                                                            type="number"
                                                            step="0.01"
                                                            min="0"
                                                            value={sellingPrice}
                                                            onChange={(e) => this.setState({ sellingPrice: e.target.value })}
                                                            placeholder="0.00"
                                                            required
                                                        />
                                                    </Form.Group>
                                                </div>
                                            </div>

                                            {(purchasePrice || sellingPrice) && (
                                                <div className="alert alert-info mb-3">
                                                    <strong>Margin:</strong> {formatCurrency(margin, this.props.currency)}
                                                    {margin < 0 && <span className="text-danger ms-2">(Loss)</span>}
                                                </div>
                                            )}

                                            {isEdit && (
                                                <Form.Group className="mb-3">
                                                    <Form.Check
                                                        type="checkbox"
                                                        label="Active"
                                                        checked={isActive}
                                                        onChange={(e) => this.setState({ isActive: e.target.checked })}
                                                    />
                                                </Form.Group>
                                            )}
                                        </div>

                                        <div className="col-md-4">
                                            <Form.Group className="mb-3">
                                                <Form.Label>Product Image</Form.Label>
                                                <Form.Control
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={this.handleImageChange}
                                                />
                                                <Form.Text className="text-muted">
                                                    Upload product image (optional)
                                                </Form.Text>
                                            </Form.Group>

                                            {(imagePreview || existingImage) && (
                                                <div className="mt-3">
                                                    <Image
                                                        src={imagePreview || `/api/products/${this.props.router.params.id}/image`}
                                                        alt="Product preview"
                                                        thumbnail
                                                        style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="d-flex gap-2 mt-3">
                                        <Button variant="primary" type="submit" disabled={loading}>
                                            {loading ? (
                                                <>
                                                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <i className={`bi ${isEdit ? 'bi-check-circle' : 'bi-plus-circle'} me-2`}></i>
                                                    {isEdit ? 'Update' : 'Create'} Product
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

// Wrap with currency context
function ProductFormWithCurrency(props) {
    const { currency } = useTenant();
    return <ProductForm {...props} currency={currency} />;
}

export default withRouter(ProductFormWithCurrency);

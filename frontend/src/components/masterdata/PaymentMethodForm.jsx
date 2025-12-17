import React, { Component } from 'react';
import { Card, Form, Button, Spinner } from 'react-bootstrap';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { withRouter } from '../../utils/withRouter';
import { AuthService } from '../../utils/auth';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { toast } from 'react-toastify';

class PaymentMethodForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isEdit: false,
            initialValues: { name: '', tenantId: '', active: true },
            tenants: [],
            loading: true,
            currentUser: AuthService.getCurrentUser()
        };

        this.schema = Yup.object().shape({
            name: Yup.string().required('Required'),
            tenantId: Yup.number().required('Required')
        });
    }

    async componentDidMount() {
        const { id } = this.props.router.params;
        const { currentUser } = this.state;

        // Set tenantId for non-Super Admin users
        if (currentUser.userType !== 'SUPER_ADMIN') {
            this.setState(prevState => ({
                initialValues: {
                    ...prevState.initialValues,
                    tenantId: currentUser.tenantId
                }
            }));
        }

        if (currentUser.userType === 'SUPER_ADMIN') {
            await this.fetchTenants();
        }

        if (id) {
            this.setState({ isEdit: true });
            await this.fetchPaymentMethod(id);
        } else {
            this.setState({ loading: false });
        }
    }

    fetchTenants = async () => {
        try {
            const res = await api.get('/tenants?size=1000');
            const tenantData = res.data.content || res.data;
            this.setState({ tenants: tenantData });
        } catch (e) {
            console.error("Error loading tenants:", e);
        }
    }

    fetchPaymentMethod = async (id) => {
        try {
            const { data } = await api.get(`/payment-methods/${id}`);
            this.setState({
                initialValues: { name: data.name, tenantId: data.tenantId, active: data.active },
                loading: false
            });
        } catch (e) {
            toast.error("Failed to load payment method");
            this.props.router.navigate('/payment-methods');
        }
    }

    handleSubmit = async (values, { setSubmitting }) => {
        const { isEdit } = this.state;
        const { id } = this.props.router.params;

        try {
            if (isEdit) {
                await api.put(`/payment-methods/${id}`, values);
                toast.success("Payment method updated");
            } else {
                await api.post('/payment-methods', values);
                toast.success("Payment method created");
            }
            this.props.router.navigate('/payment-methods');
        } catch (e) {
            toast.error(e.response?.data || "Operation failed");
            setSubmitting(false);
        }
    }

    handleCancel = () => this.props.router.navigate('/payment-methods');

    render() {
        const { isEdit, initialValues, tenants, loading, currentUser } = this.state;
        if (loading) return <MainLayout><Spinner animation="border" /></MainLayout>;

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'Master Data', icon: 'bi-database' },
                        { label: 'Payment Methods', link: '/payment-methods', icon: 'bi-credit-card' },
                        { label: isEdit ? 'Edit Payment Method' : 'Create Payment Method', icon: isEdit ? 'bi-pencil-square' : 'bi-plus-circle' }
                    ]} />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>
                            <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                            {isEdit ? 'Edit Payment Method' : 'Create Payment Method'}
                        </h2>
                        <Button variant="outline-secondary" onClick={this.handleCancel}>
                            <i className="bi bi-arrow-left me-2"></i>Back to List
                        </Button>
                    </div>

                    <Card className="shadow-sm">
                        <Card.Body>
                            <Formik
                                initialValues={initialValues}
                                validationSchema={this.schema}
                                onSubmit={this.handleSubmit}
                                enableReinitialize
                            >
                                {({ handleSubmit, handleChange, values, errors, touched, isSubmitting }) => (
                                    <Form onSubmit={handleSubmit}>
                                        {currentUser.userType === 'SUPER_ADMIN' && (
                                            <Form.Group className="mb-3">
                                                <Form.Label>Tenant *</Form.Label>
                                                <Form.Select name="tenantId" value={values.tenantId} onChange={handleChange} isInvalid={touched.tenantId && !!errors.tenantId}>
                                                    <option value="">Select Tenant</option>
                                                    {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                                </Form.Select>
                                                <Form.Control.Feedback type="invalid">{errors.tenantId}</Form.Control.Feedback>
                                            </Form.Group>
                                        )}

                                        <Form.Group className="mb-3">
                                            <Form.Label>Payment Method Name *</Form.Label>
                                            <Form.Control name="name" value={values.name} onChange={handleChange} isInvalid={touched.name && !!errors.name} />
                                            <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                                        </Form.Group>

                                        <Form.Group className="mb-3">
                                            <Form.Check type="checkbox" label="Active" name="active" checked={values.active} onChange={handleChange} />
                                        </Form.Group>

                                        <Button className="me-2" variant="primary" type="submit" disabled={isSubmitting}>
                                            <i className={`bi ${isEdit ? 'bi-check-circle' : 'bi-plus-circle'} me-2`}></i>
                                            {isEdit ? 'Update' : 'Create'}
                                        </Button>
                                        <Button variant="secondary" onClick={this.handleCancel}>
                                            <i className="bi bi-x-circle me-2"></i>Cancel
                                        </Button>
                                    </Form>
                                )}
                            </Formik>
                        </Card.Body>
                    </Card>
                </div>
            </MainLayout>
        );
    }
}

export default withRouter(PaymentMethodForm);

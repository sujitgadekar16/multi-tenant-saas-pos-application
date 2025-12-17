import React, { Component } from 'react';
import { Card, Form, Button, Row, Col, Spinner, Image } from 'react-bootstrap';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { withRouter } from '../../utils/withRouter';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { toast } from 'react-toastify';

class TenantForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isEdit: false,
            initialValues: {
                name: '',
                email: '',
                contactNumber: '',
                address: '',
                trnNumber: '',
                cgstPercent: 0,
                sgstPercent: 0,
                currency: 'INR'
            },
            loading: true,
            selectedFile: null,
            previewImage: null
        };

        this.schema = Yup.object().shape({
            name: Yup.string().required('Required'),
            email: Yup.string().email('Invalid email').required('Required'),
            // others optional
        });
    }

    async componentDidMount() {
        const { id } = this.props.router.params;
        if (id) {
            this.setState({ isEdit: true });
            await this.fetchTenant(id);
        } else {
            this.setState({ loading: false });
        }
    }

    fetchTenant = async (id) => {
        try {
            const { data } = await api.get(`/tenants/${id}`);
            this.setState({
                initialValues: {
                    name: data.name,
                    email: data.email,
                    contactNumber: data.contactNumber || '',
                    address: data.address || '',
                    trnNumber: data.trnNumber || '',
                    cgstPercent: data.cgstPercent || 0,
                    sgstPercent: data.sgstPercent || 0,
                    currency: data.currency || 'INR'
                },
                loading: false
            });
            // Try fetching logo
            try {
                // Accessing logo requires array buffer
                const logoRes = await api.get(`/tenants/${id}/logo`, { responseType: 'blob' });
                if (logoRes.data.size > 0) {
                    this.setState({ previewImage: URL.createObjectURL(logoRes.data) });
                }
            } catch (e) { } // ignore
        } catch (e) {
            toast.error("Failed to load tenant");
            this.props.router.navigate('/tenants');
        }
    }

    handleFileChange = (e) => {
        const file = e.currentTarget.files[0];
        if (file) {
            this.setState({ selectedFile: file, previewImage: URL.createObjectURL(file) });
        }
    }

    handleSubmit = async (values, { setSubmitting }) => {
        const { isEdit, selectedFile } = this.state;
        const { id } = this.props.router.params;

        const formData = new FormData();
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        if (selectedFile) formData.append('logo', selectedFile);

        try {
            if (isEdit) {
                await api.put(`/tenants/${id}`, formData);
                toast.success("Tenant updated");
            } else {
                await api.post('/tenants', formData);
                toast.success("Tenant created");
            }
            this.props.router.navigate('/tenants');
        } catch (e) {
            toast.error("Operation failed");
            setSubmitting(false);
        }
    }

    render() {
        const { isEdit, initialValues, loading, previewImage } = this.state;
        if (loading) return <MainLayout><Spinner animation="border" /></MainLayout>;

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'Tenants', link: '/tenants', icon: 'bi-buildings' },
                        { label: isEdit ? 'Edit Tenant' : 'Create Tenant', icon: isEdit ? 'bi-pencil-square' : 'bi-plus-circle' }
                    ]} />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>
                            <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                            {isEdit ? 'Edit Tenant' : 'Create Tenant'}
                        </h2>
                        <Button variant="outline-secondary" onClick={() => this.props.router.navigate('/tenants')}>
                            <i className="bi bi-arrow-left me-2"></i>
                            Back to List
                        </Button>
                    </div>
                    <Card className="shadow border-0 p-4">
                        <Formik
                            initialValues={initialValues}
                            validationSchema={this.schema}
                            onSubmit={this.handleSubmit}
                            enableReinitialize
                        >
                            {({ handleSubmit, handleChange, values, errors, touched, isSubmitting }) => (
                                <Form onSubmit={handleSubmit}>
                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Name</Form.Label>
                                                <Form.Control name="name" value={values.name} onChange={handleChange} isInvalid={touched.name && !!errors.name} />
                                                <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Email</Form.Label>
                                                <Form.Control name="email" value={values.email} onChange={handleChange} isInvalid={touched.email && !!errors.email} />
                                                <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Contact Number</Form.Label>
                                                <Form.Control name="contactNumber" value={values.contactNumber} onChange={handleChange} />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Address</Form.Label>
                                                <Form.Control name="address" value={values.address} onChange={handleChange} />
                                            </Form.Group>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>TRN Number</Form.Label>
                                                <Form.Control name="trnNumber" value={values.trnNumber} onChange={handleChange} />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>CGST %</Form.Label>
                                                <Form.Control type="number" name="cgstPercent" value={values.cgstPercent} onChange={handleChange} />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>SGST %</Form.Label>
                                                <Form.Control type="number" name="sgstPercent" value={values.sgstPercent} onChange={handleChange} />
                                            </Form.Group>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col md={12}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Currency</Form.Label>
                                                <Form.Select name="currency" value={values.currency} onChange={handleChange}>
                                                    <option value="INR">INR - Indian Rupee (₹)</option>
                                                    <option value="USD">USD - US Dollar ($)</option>
                                                    <option value="EUR">EUR - Euro (€)</option>
                                                    <option value="GBP">GBP - British Pound (£)</option>
                                                    <option value="AED">AED - UAE Dirham (د.إ)</option>
                                                    <option value="SAR">SAR - Saudi Riyal (﷼)</option>
                                                    <option value="JPY">JPY - Japanese Yen (¥)</option>
                                                    <option value="CNY">CNY - Chinese Yuan (¥)</option>
                                                </Form.Select>
                                            </Form.Group>
                                        </Col>
                                    </Row>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Logo</Form.Label>
                                        <Form.Control type="file" onChange={this.handleFileChange} />
                                        {previewImage && <Image src={previewImage} thumbnail className="mt-2" style={{ maxHeight: '100px' }} />}
                                    </Form.Group>

                                    <Button className="me-2 text-white" variant="primary" type="submit" disabled={isSubmitting}>
                                        <i className="bi bi-save me-2"></i>{isEdit ? 'Update' : 'Create'}
                                    </Button>
                                    <Button variant="secondary" onClick={() => this.props.router.navigate('/tenants')}>
                                        <i className="bi bi-x-lg me-2"></i>Cancel
                                    </Button>
                                </Form>
                            )}
                        </Formik>
                    </Card>
                </div>
            </MainLayout>
        );
    }
}

export default withRouter(TenantForm);

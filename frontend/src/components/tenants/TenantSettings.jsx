import React, { Component } from 'react';
import { Card, Form, Button, Row, Col, Spinner, Image } from 'react-bootstrap';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Select from 'react-select';
import { withRouter } from '../../utils/withRouter';
import MainLayout from '../layout/MainLayout';
import api from '../../services/api';
import { AuthService } from '../../utils/auth';
import { toast } from 'react-toastify';

class TenantSettings extends Component {
    constructor(props) {
        super(props);
        this.state = {
            tenantId: null, // User's tenant OR selected tenant (Super Admin)
            initialValues: {
                name: '',
                address: '',
                contactNumber: '',
                email: '',
                trnNumber: '',
                cgstPercent: 0,
                sgstPercent: 0
            },
            loading: true,
            previewImage: null,
            selectedFile: null,
            tenants: [], // for Super Admin dropdown
            currentUser: AuthService.getCurrentUser(),
            readOnly: false
        };
    }

    async componentDidMount() {
        const { currentUser } = this.state;
        if (currentUser.userType === 'SUPER_ADMIN') {
            await this.fetchTenantsList();
            this.setState({ loading: false, readOnly: false }); // Super Admin selects tenant to edit
        } else {
            // Company Admin or Employee
            await this.fetchMySettings();
            this.setState({
                readOnly: currentUser.userType === 'EMPLOYEE'
            });
        }
    }

    fetchTenantsList = async () => {
        try {
            const res = await api.get('/tenants?size=1000');
            const tenantData = res.data.content || res.data;
            this.setState({ tenants: tenantData.map(t => ({ value: t.id, label: t.name })) });
        } catch (e) {
            console.error("Error loading tenants:", e);
            toast.error("Failed to load tenants");
        }
    }

    fetchMySettings = async () => {
        try {
            const res = await api.get('/tenants/my/settings');
            this.setTenantData(res.data);
        } catch (e) { toast.error("Failed to load settings"); }
    }

    fetchTenantById = async (id) => {
        this.setState({ loading: true });
        try {
            const res = await api.get(`/tenants/${id}`);
            this.setTenantData(res.data);
        } catch (e) { toast.error("Failed to load tenant"); }
        this.setState({ loading: false });
    }

    setTenantData = async (data) => {
        this.setState({
            tenantId: data.id,
            initialValues: {
                name: data.name,
                address: data.address || '',
                contactNumber: data.contactNumber || '',
                email: data.email || '',
                trnNumber: data.trnNumber || '',
                cgstPercent: data.cgstPercent || 0,
                sgstPercent: data.sgstPercent || 0
            },
            loading: false
        });
        // logo
        try {
            const logoRes = await api.get(`/tenants/${data.id}/logo`, { responseType: 'blob' });
            if (logoRes.data.size > 0) this.setState({ previewImage: URL.createObjectURL(logoRes.data) });
            else this.setState({ previewImage: null });
        } catch (e) { this.setState({ previewImage: null }); }
    }

    handleTenantSelect = (opt) => {
        if (opt) {
            this.fetchTenantById(opt.value);
        } else {
            this.setState({ tenantId: null, initialValues: { name: '' /*...*/ }, previewImage: null });
        }
    }

    handleFileChange = (e) => {
        const file = e.currentTarget.files[0];
        if (file) {
            this.setState({ selectedFile: file, previewImage: URL.createObjectURL(file) });
        }
    }

    handleSubmit = async (values, { setSubmitting }) => {
        const { tenantId, selectedFile, currentUser } = this.state;
        const formData = new FormData();

        // If Super Admin, can update Name. If Company Admin, cannot.
        // Backend handles Name update permission. But let's send it anyway.
        Object.keys(values).forEach(key => formData.append(key, values[key]));
        if (selectedFile) formData.append('logo', selectedFile);

        try {
            if (currentUser.userType === 'SUPER_ADMIN') {
                if (!tenantId) { toast.error("Select a tenant"); setSubmitting(false); return; }
                await api.put(`/tenants/${tenantId}`, formData);
            } else {
                await api.put('/tenants/my/settings', formData);
            }
            toast.success("Settings updated");
        } catch (e) {
            toast.error("Update failed");
        }
        setSubmitting(false);
    }

    render() {
        const { loading, initialValues, tenants, currentUser, readOnly, previewImage, tenantId } = this.state;

        if (loading && currentUser.userType !== 'SUPER_ADMIN') return <MainLayout><Spinner animation="border" /></MainLayout>;

        return (
            <MainLayout>
                <div className="py-4">
                    <h2>Settings</h2>
                    <Card className="shadow border-0 p-4">
                        {currentUser.userType === 'SUPER_ADMIN' && (
                            <div className="mb-4">
                                <Form.Label>Select Tenant to Edit</Form.Label>
                                <Select options={tenants} onChange={this.handleTenantSelect} placeholder="Select Tenant..." />
                            </div>
                        )}

                        {(!loading && (tenantId || currentUser.userType !== 'SUPER_ADMIN')) && (
                            <Formik
                                initialValues={initialValues}
                                enableReinitialize
                                onSubmit={this.handleSubmit}
                            >
                                {({ handleSubmit, handleChange, values, isSubmitting }) => (
                                    <Form onSubmit={handleSubmit}>
                                        <fieldset disabled={readOnly}>
                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Tenant Name</Form.Label>
                                                        <Form.Control
                                                            name="name"
                                                            value={values.name}
                                                            onChange={handleChange}
                                                            // Read only for Company Admin (backend enforces, but UI should too)
                                                            disabled={currentUser.userType === 'COMPANY_ADMIN'}
                                                        />
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Email</Form.Label>
                                                        <Form.Control name="email" value={values.email} onChange={handleChange} />
                                                    </Form.Group>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Address</Form.Label>
                                                        <Form.Control name="address" value={values.address} onChange={handleChange} />
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Contact</Form.Label>
                                                        <Form.Control name="contactNumber" value={values.contactNumber} onChange={handleChange} />
                                                    </Form.Group>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col md={4}><Form.Group className="mb-3"><Form.Label>TRN</Form.Label><Form.Control name="trnNumber" value={values.trnNumber} onChange={handleChange} /></Form.Group></Col>
                                                <Col md={4}><Form.Group className="mb-3"><Form.Label>CGST %</Form.Label><Form.Control type="number" name="cgstPercent" value={values.cgstPercent} onChange={handleChange} /></Form.Group></Col>
                                                <Col md={4}><Form.Group className="mb-3"><Form.Label>SGST %</Form.Label><Form.Control type="number" name="sgstPercent" value={values.sgstPercent} onChange={handleChange} /></Form.Group></Col>
                                            </Row>

                                            <Form.Group className="mb-3">
                                                <Form.Label>Logo</Form.Label>
                                                {!readOnly && <Form.Control type="file" onChange={this.handleFileChange} />}
                                                {previewImage && <Image src={previewImage} thumbnail className="mt-2" style={{ maxHeight: '100px' }} />}
                                            </Form.Group>

                                            {!readOnly && (
                                                <Button type="submit" disabled={isSubmitting}>
                                                    <i className="bi bi-save me-2"></i>Save Changes
                                                </Button>
                                            )}
                                        </fieldset>
                                    </Form>
                                )}
                            </Formik>
                        )}

                        {currentUser.userType === 'SUPER_ADMIN' && !tenantId && (
                            <div className="text-muted text-center py-5">Please select a tenant to manage settings.</div>
                        )}
                    </Card>
                </div>
            </MainLayout>
        );
    }
}

export default withRouter(TenantSettings);

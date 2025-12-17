import React, { Component } from 'react';
import { Card, Form, Button, Row, Col, Spinner, Alert, Image } from 'react-bootstrap';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Select from 'react-select';
import { withRouter } from '../../utils/withRouter';
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { AuthService } from '../../utils/auth';
import { toast } from 'react-toastify';

class UserForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isEdit: false,
            initialValues: {
                name: '',
                email: '',
                phone: '',
                userType: 'EMPLOYEE',
                tenantId: '',
                password: '',
                active: true
            },
            tenants: [],
            loading: true,
            currentUser: AuthService.getCurrentUser(),
            previewImage: null,
            selectedFile: null
        };

        // Validation Schemas
        this.createSchema = Yup.object().shape({
            name: Yup.string().required('Required'),
            email: Yup.string().email('Invalid email').required('Required'),
            userType: Yup.string().required('Required'),
            password: Yup.string().min(6, 'Min 6 chars').required('Required'),
            tenantId: Yup.string().test('tenant-required', 'Tenant required', function (val) {
                const { userType } = this.parent;
                const currentUser = AuthService.getCurrentUser();
                if (currentUser.userType !== 'SUPER_ADMIN') return true; // Company admin, automatically handled
                if (userType !== 'SUPER_ADMIN' && !val) return false;
                return true;
            })
        });

        this.editSchema = Yup.object().shape({
            name: Yup.string().required('Required'),
            email: Yup.string().email('Invalid email').required('Required'),
        });
    }

    async componentDidMount() {
        const { id } = this.props.router.params;
        if (this.state.currentUser.userType === 'SUPER_ADMIN') {
            await this.fetchTenants();
        }

        if (id) {
            this.setState({ isEdit: true });
            await this.fetchUser(id);
        } else {
            this.setState({ loading: false });
        }
    }

    fetchTenants = async () => {
        try {
            const res = await api.get('/tenants?size=1000'); // Request large page size to get all tenants
            const tenantData = res.data.content || res.data; // Handle both paginated and non-paginated responses
            const options = tenantData.map(t => ({ value: t.id, label: t.name }));
            this.setState({ tenants: options });
        } catch (e) {
            console.error("Error loading tenants:", e);
            toast.error("Could not load tenants");
        }
    }

    fetchUser = async (id) => {
        try {
            const { data } = await api.get('/users/' + id);
            this.setState({
                initialValues: {
                    name: data.name,
                    email: data.email,
                    phone: data.phone || '',
                    userType: data.userType,
                    tenantId: data.tenantId,
                    password: '', // Don't fill password
                    active: data.active
                },
                loading: false
            });
            // Optionally fetch profile pic
        } catch (e) {
            toast.error("Error loading user");
            this.props.router.navigate('/users');
        }
    };

    handleFileChange = (e) => {
        const file = e.currentTarget.files[0];
        if (file) {
            this.setState({
                selectedFile: file,
                previewImage: URL.createObjectURL(file)
            });
        }
    }

    handleSubmit = async (values, { setSubmitting }) => {
        const { isEdit, selectedFile } = this.state;
        const { id } = this.props.router.params;

        const formData = new FormData();
        // user dto as json string
        const userDto = {
            name: values.name,
            email: values.email,
            phone: values.phone,
            userType: values.userType,
            tenantId: values.tenantId,
            active: values.active,
            password: !isEdit ? values.password : undefined
        };

        formData.append('user', JSON.stringify(userDto));
        if (selectedFile) {
            formData.append('profilePicture', selectedFile);
        }

        try {
            if (isEdit) {
                await api.put(`/users/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                toast.success("User updated");
            } else {
                await api.post('/users', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                toast.success("User created");
            }
            this.props.router.navigate('/users');
        } catch (e) {
            toast.error(e.response?.data?.message || "Operation failed");
            setSubmitting(false);
        }
    }

    render() {
        const { isEdit, initialValues, tenants, loading, currentUser, previewImage } = this.state;

        if (loading) return <MainLayout><div className="text-center py-5"><Spinner animation="border" /></div></MainLayout>;

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'Users', link: '/users', icon: 'bi-people' },
                        { label: isEdit ? 'Edit User' : 'Create User', icon: isEdit ? 'bi-pencil-square' : 'bi-plus-circle' }
                    ]} />

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2>
                            <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                            {isEdit ? 'Edit User' : 'Create User'}
                        </h2>
                        <Button variant="outline-secondary" onClick={() => this.props.router.navigate('/users')}>
                            <i className="bi bi-arrow-left me-2"></i>
                            Back to List
                        </Button>
                    </div>
                    <Card className="shadow border-0 p-4">
                        <Formik
                            initialValues={initialValues}
                            validationSchema={isEdit ? this.editSchema : this.createSchema}
                            onSubmit={this.handleSubmit}
                            enableReinitialize
                        >
                            {({
                                handleSubmit,
                                handleChange,
                                handleBlur,
                                setFieldValue,
                                values,
                                touched,
                                errors,
                                isSubmitting
                            }) => (
                                <Form onSubmit={handleSubmit} noValidate>
                                    <Row className="mb-3">
                                        <Col md={6}>
                                            <Form.Group controlId="name">
                                                <Form.Label>Name</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    name="name"
                                                    value={values.name}
                                                    onChange={handleChange}
                                                    isInvalid={touched.name && !!errors.name}
                                                />
                                                <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group controlId="email">
                                                <Form.Label>Email</Form.Label>
                                                <Form.Control
                                                    type="email"
                                                    name="email"
                                                    value={values.email}
                                                    onChange={handleChange}
                                                    isInvalid={touched.email && !!errors.email}
                                                />
                                                <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Row className="mb-3">
                                        <Col md={6}>
                                            <Form.Group controlId="phone">
                                                <Form.Label>Phone</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    name="phone"
                                                    value={values.phone}
                                                    onChange={handleChange}
                                                />
                                            </Form.Group>
                                        </Col>

                                        {currentUser.userType === 'SUPER_ADMIN' && (
                                            <Col md={6}>
                                                <Form.Group controlId="userType">
                                                    <Form.Label>User Type</Form.Label>
                                                    <Form.Select
                                                        name="userType"
                                                        value={values.userType}
                                                        onChange={handleChange}
                                                        disabled={currentUser.userType !== 'SUPER_ADMIN'} // only super admin changes roles
                                                    >
                                                        <option value="EMPLOYEE">Employee</option>
                                                        <option value="COMPANY_ADMIN">Company Admin</option>
                                                        <option value="SUPER_ADMIN">Super Admin</option>
                                                    </Form.Select>
                                                </Form.Group>
                                            </Col>
                                        )}
                                    </Row>

                                    {/* Tenant Select for Super Admin */}
                                    {currentUser.userType === 'SUPER_ADMIN' && values.userType !== 'SUPER_ADMIN' && (
                                        <Form.Group className="mb-3">
                                            <Form.Label>Tenant</Form.Label>
                                            <Select
                                                name="tenantId"
                                                options={tenants}
                                                value={tenants.find(t => t.value === values.tenantId)}
                                                onChange={(opt) => setFieldValue('tenantId', opt ? opt.value : '')}
                                                placeholder="Select Tenant"
                                            />
                                            {touched.tenantId && errors.tenantId && <div className="text-danger small mt-1">{errors.tenantId}</div>}
                                        </Form.Group>
                                    )}

                                    {!isEdit && (
                                        <Form.Group className="mb-3">
                                            <Form.Label>Password</Form.Label>
                                            <Form.Control
                                                type="password"
                                                name="password"
                                                value={values.password}
                                                onChange={handleChange}
                                                isInvalid={touched.password && !!errors.password}
                                            />
                                            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
                                        </Form.Group>
                                    )}

                                    <Form.Group className="mb-3">
                                        <Form.Label>Profile Picture</Form.Label>
                                        <Form.Control type="file" onChange={this.handleFileChange} />
                                        {previewImage && <Image src={previewImage} thumbnail className="mt-2" style={{ maxHeight: '150px' }} />}
                                    </Form.Group>

                                    <Form.Group className="mb-4">
                                        <Form.Check
                                            type="switch"
                                            id="active-switch"
                                            label="Active"
                                            name="active"
                                            checked={values.active}
                                            onChange={handleChange}
                                        />
                                    </Form.Group>

                                    <Button variant="primary" type="submit" disabled={isSubmitting}>
                                        <i className="bi bi-save me-2"></i>{isEdit ? 'Update User' : 'Create User'}
                                    </Button>
                                    <Button variant="secondary" className="ms-2" onClick={() => this.props.router.navigate('/users')}>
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

export default withRouter(UserForm);

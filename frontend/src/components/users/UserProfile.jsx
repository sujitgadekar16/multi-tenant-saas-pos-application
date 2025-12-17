import React, { Component } from 'react';
import { Card, Form, Button, Row, Col, Image } from 'react-bootstrap';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { withRouter } from '../../utils/withRouter';
import { ThemeContext } from '../../context/ThemeContext'; // Import Context
import MainLayout from '../layout/MainLayout';
import Breadcrumbs from '../common/Breadcrumbs';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { AuthService } from '../../utils/auth';

class UserProfile extends Component {
    static contextType = ThemeContext;

    constructor(props) {
        super(props);
        this.state = {
            user: null,
            loading: true,
            previewImage: null,
            selectedFile: null
        };
    }

    async componentDidMount() {
        this.fetchProfile();
    }

    fetchProfile = async () => {
        try {
            const { data } = await api.get('/users/me');
            this.setState({ user: data, loading: false });
            this.setState({ user: data, loading: false });
            try {
                const picRes = await api.get(`/users/${data.id}/profile-picture`, { responseType: 'blob' });
                if (picRes.data.size > 0) this.setState({ previewImage: URL.createObjectURL(picRes.data) });
            } catch (e) {
            }
        } catch (e) {
            toast.error("Failed to load profile");
        }
    };

    handleFileChange = async (e) => {
        const file = e.currentTarget.files[0];
        if (file) {
            const formData = new FormData();
            formData.append('file', file);
            try {
                await api.put('/users/me/profile-picture', formData);
                this.setState({ previewImage: URL.createObjectURL(file) });
                toast.success("Profile picture updated. Refresh the page to see changes in header.");
            } catch (e) {
                toast.error("Failed to update picture");
            }
        }
    }

    handleSubmit = async (values, { setSubmitting }) => {
        const { user } = this.state;

        const userDto = {
            name: values.name,
            phone: values.phone,
            email: values.email
        };

        try {
            const formData = new FormData();
            formData.append('user', JSON.stringify(userDto));

            await api.put(`/users/${user.id}`, formData);
            toast.success("Profile updated");

            toast.success("Profile updated");

            const localUser = AuthService.getCurrentUser();
            if (localUser) {
                localUser.name = values.name;
                localStorage.setItem('user', JSON.stringify(localUser));
            }

        } catch (e) {
            toast.error("Update failed");
        }
        setSubmitting(false);
    }

    render() {
        const { user, loading, previewImage } = this.state;
        const { primaryColor, changeColor, themeMode, toggleTheme } = this.context; // Access Context

        if (loading) return <MainLayout>Loading...</MainLayout>;

        return (
            <MainLayout>
                <div className="py-4">
                    <Breadcrumbs items={[
                        { label: 'Home', link: '/dashboard', icon: 'bi-house-door' },
                        { label: 'My Profile', icon: 'bi-person-circle' }
                    ]} />

                    <h2><i className="bi bi-person-circle me-2"></i>My Profile</h2>
                    <Row>
                        <Col md={4}>
                            <Card className="shadow border-0 text-center p-4 mb-3">
                                <div className="mb-3 d-flex justify-content-center">
                                    <div style={{ width: 150, height: 150, borderRadius: '50%', overflow: 'hidden', background: '#ccc' }}>
                                        {previewImage ? (
                                            <Image src={previewImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div className="d-flex align-items-center justify-content-center h-100 display-4 text-white bg-secondary">
                                                {user.name.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <Form.Group className="mb-3">
                                    <Form.Label className="btn btn-outline-primary btn-sm">
                                        <i className="bi bi-camera me-1"></i>Change Picture
                                        <Form.Control type="file" hidden onChange={this.handleFileChange} />
                                    </Form.Label>
                                </Form.Group>
                                <h4>{user.name}</h4>
                                <p className="text-muted"><span className="badge bg-secondary">{user.userType}</span></p>
                                {user.tenantName && <p><strong><i className="bi bi-building me-1"></i>Tenant:</strong> {user.tenantName}</p>}

                                <hr />
                                <div className="text-start">
                                    <h5 className="mb-3">Appearance</h5>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Theme Mode</Form.Label>
                                        <div className="d-flex align-items-center">
                                            <Button
                                                variant={themeMode === 'light' ? 'outline-secondary' : 'outline-light'}
                                                onClick={toggleTheme}
                                            >
                                                {themeMode === 'light' ? <i className="bi bi-sun-fill text-warning me-2"></i> : <i className="bi bi-moon-stars-fill text-white me-2"></i>}
                                                {themeMode === 'light' ? 'Light Mode' : 'Dark Mode'}
                                            </Button>
                                        </div>
                                    </Form.Group>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Brand Color</Form.Label>
                                        <div className="d-flex align-items-center">
                                            <Form.Control
                                                type="color"
                                                value={primaryColor}
                                                onChange={(e) => changeColor(e.target.value)}
                                                className="form-control-color me-2"
                                                title="Choose your color"
                                            />
                                            <span className="text-muted">{primaryColor}</span>
                                        </div>
                                    </Form.Group>
                                </div>
                            </Card>
                        </Col>
                        <Col md={8}>
                            <Card className="shadow border-0 p-4">
                                <Formik
                                    initialValues={{
                                        name: user.name,
                                        email: user.email,
                                        phone: user.phone || ''
                                    }}
                                    validationSchema={Yup.object({
                                        name: Yup.string().required(),
                                        email: Yup.string().email().required()
                                    })}
                                    onSubmit={this.handleSubmit}
                                >
                                    {({ handleSubmit, handleChange, values, errors, touched, isSubmitting }) => (
                                        <Form onSubmit={handleSubmit}>
                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Name</Form.Label>
                                                        <Form.Control name="name" value={values.name} onChange={handleChange} isInvalid={!!errors.name} />
                                                        <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Role (Read Only)</Form.Label>
                                                        <Form.Control value={user.userType} readOnly disabled />
                                                    </Form.Group>
                                                </Col>
                                            </Row>

                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Email</Form.Label>
                                                        <Form.Control name="email" value={values.email} onChange={handleChange} isInvalid={!!errors.email} />
                                                        <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                                                    </Form.Group>
                                                </Col>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Phone</Form.Label>
                                                        <Form.Control name="phone" value={values.phone} onChange={handleChange} />
                                                    </Form.Group>
                                                </Col>
                                            </Row>

                                            <Button type="submit" disabled={isSubmitting} variant="primary">
                                                <i className="bi bi-save me-2"></i>Update Profile
                                            </Button>
                                        </Form>
                                    )}
                                </Formik>
                            </Card>
                        </Col>
                    </Row>
                </div>
            </MainLayout>
        );
    }
}

export default withRouter(UserProfile);

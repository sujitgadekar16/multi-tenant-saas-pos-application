import React, { Component } from 'react';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Formik } from 'formik';
import * as Yup from 'yup';
import api from '../../services/api';
import { AuthService } from '../../utils/auth';
import { withRouter } from '../../utils/withRouter';
import { toast } from 'react-toastify';

const LoginSchema = Yup.object().shape({
    email: Yup.string().email('Invalid email').required('Required'),
    password: Yup.string().required('Required'),
});

class LoginPage extends Component {
    constructor(props) {
        super(props);
        if (AuthService.isAuthenticated()) {
            this.props.router.navigate('/dashboard');
        }
    }

    handleSubmit = async (values, { setSubmitting, setStatus }) => {
        try {
            const response = await api.post('/auth/login', values);
            AuthService.login(response.data); // data contains { token, user }
            toast.success('Login Successful');
            this.props.router.navigate('/dashboard');
        } catch (error) {
            console.error(error);
            const msg = error.response?.data || 'Login failed. Please check credentials.';
            setStatus(typeof msg === 'string' ? msg : JSON.stringify(msg));
            toast.error('Login Failed');
            setSubmitting(false);
        }
    };

    render() {
        return (
            <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light"
                style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                <Container style={{ maxWidth: '400px' }}>
                    <Card className="shadow-lg border-0 rounded-4">
                        <Card.Body className="p-5">
                            <div className="text-center mb-4">
                                <h2 className="fw-bold text-primary">Sign In</h2>
                                <p className="text-muted">Welcome back to POS App</p>
                            </div>

                            <Formik
                                initialValues={{ email: '', password: '' }}
                                validationSchema={LoginSchema}
                                onSubmit={this.handleSubmit}
                            >
                                {({
                                    handleSubmit,
                                    handleChange,
                                    handleBlur,
                                    values,
                                    touched,
                                    errors,
                                    isSubmitting,
                                    status
                                }) => (
                                    <Form noValidate onSubmit={handleSubmit}>
                                        {status && <Alert variant="danger" className="py-2 text-center small">{status}</Alert>}

                                        <Form.Group className="mb-3" controlId="formBasicEmail">
                                            <Form.Label className="fw-medium">Email address</Form.Label>
                                            <Form.Control
                                                type="email"
                                                name="email"
                                                placeholder="Enter email"
                                                value={values.email}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                isInvalid={touched.email && !!errors.email}
                                                className="rounded-3 py-2"
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {errors.email}
                                            </Form.Control.Feedback>
                                        </Form.Group>

                                        <Form.Group className="mb-4" controlId="formBasicPassword">
                                            <Form.Label className="fw-medium">Password</Form.Label>
                                            <Form.Control
                                                type="password"
                                                name="password"
                                                placeholder="Password"
                                                value={values.password}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                isInvalid={touched.password && !!errors.password}
                                                className="rounded-3 py-2"
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {errors.password}
                                            </Form.Control.Feedback>
                                        </Form.Group>

                                        <Button
                                            variant="primary"
                                            type="submit"
                                            className="w-100 rounded-3 py-2 fw-bold"
                                            disabled={isSubmitting}
                                            style={{ transition: 'all 0.3s' }}
                                        >
                                            {isSubmitting ? <Spinner size="sm" animation="border" /> : 'Log In'}
                                        </Button>
                                    </Form>
                                )}
                            </Formik>
                        </Card.Body>
                    </Card>
                    <div className="text-center mt-3 text-muted">
                        <small>&copy; 2025 Restaurant POS</small>
                    </div>
                </Container>
            </div>
        );
    }
}

export default withRouter(LoginPage);

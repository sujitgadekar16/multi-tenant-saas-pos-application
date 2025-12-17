import React, { Component } from 'react';
import { Navbar, Container, Nav, NavDropdown, Image } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import { AuthService } from '../../utils/auth';
import { withRouter } from '../../utils/withRouter';
import ConfirmationModal from '../common/ConfirmationModal';
import ChangePasswordModal from '../users/ChangePasswordModal';
import api from '../../services/api';
import { toast } from 'react-toastify';

class MainLayout extends Component {
    constructor(props) {
        super(props);
        this.state = {
            showLogoutConfirm: false,
            showChangePasswordModal: false,
            user: AuthService.getCurrentUser(),
            profilePic: null
        };
    }

    componentDidMount() {
        this.fetchUserDetails();
    }

    fetchUserDetails = async () => {
        const currentUser = AuthService.getCurrentUser();
        if (currentUser && currentUser.id) {
            try {
                // Fetch full user details to get tenantName if not in local storage
                const userRes = await api.get('/users/me');
                this.setState({ user: userRes.data });

                const picRes = await api.get(`/users/${currentUser.id}/profile-picture`, { responseType: 'blob' });
                if (picRes.data.size > 0) {
                    this.setState({ profilePic: URL.createObjectURL(picRes.data) });
                }
            } catch (e) { }
        }
    }

    handleLogoutClick = () => {
        this.setState({ showLogoutConfirm: true });
    };

    handleLogoutConfirm = async () => {
        try {
            await api.post('/auth/logout');
        } catch (e) { }
        AuthService.logout();
        this.props.router.navigate('/login');
        toast.success('Logged out successfully');
    };

    render() {
        const { user, showLogoutConfirm, profilePic } = this.state;
        const { children } = this.props;

        const brandName = (user?.userType === 'SUPER_ADMIN') ? 'POS App' : (user?.tenantName || 'POS App');

        return (
            <div className="d-flex flex-column min-vh-100 bg-light">
                <Navbar bg="white" expand="lg" className="shadow-sm mb-4 border-bottom" sticky="top">
                    <Container fluid>
                        <Navbar.Brand href="/" className="fw-bold text-primary" style={{ fontSize: '1.5rem' }}>
                            <i className="bi bi-grid-3x3-gap-fill me-2"></i>
                            {brandName}
                        </Navbar.Brand>
                        <Navbar.Toggle aria-controls="basic-navbar-nav" />
                        <Navbar.Collapse id="basic-navbar-nav">
                            <Nav className="me-auto">
                                <Nav.Link as={NavLink} to="/dashboard" className="px-3 fw-medium">
                                    <i className="bi bi-speedometer2 me-2"></i>Dashboard
                                </Nav.Link>
                                {(user?.userType === 'SUPER_ADMIN' || user?.userType === 'COMPANY_ADMIN') && (
                                    <Nav.Link as={NavLink} to="/users" className="px-3 fw-medium">
                                        <i className="bi bi-people me-2"></i>Users
                                    </Nav.Link>
                                )}
                                {user?.userType === 'SUPER_ADMIN' && (
                                    <Nav.Link as={NavLink} to="/tenants" className="px-3 fw-medium">
                                        <i className="bi bi-buildings me-2"></i>Tenants
                                    </Nav.Link>
                                )}
                                <NavDropdown title={
                                    <span className="fw-medium">
                                        <i className="bi bi-box-seam me-2"></i>Catalog
                                    </span>
                                } id="catalog-dropdown" className="px-2">
                                    <NavDropdown.Item as={NavLink} to="/categories">
                                        <i className="bi bi-tags me-2"></i>Categories
                                    </NavDropdown.Item>
                                    <NavDropdown.Item as={NavLink} to="/products">
                                        <i className="bi bi-basket me-2"></i>Products
                                    </NavDropdown.Item>
                                </NavDropdown>
                                <NavDropdown title={
                                    <span className="fw-medium">
                                        <i className="bi bi-database me-2"></i>Master Data
                                    </span>
                                } id="masterdata-dropdown" className="px-2">
                                    <NavDropdown.Item as={NavLink} to="/tables">
                                        <i className="bi bi-table me-2"></i>Tables
                                    </NavDropdown.Item>
                                    <NavDropdown.Item as={NavLink} to="/payment-methods">
                                        <i className="bi bi-credit-card me-2"></i>Payment Methods
                                    </NavDropdown.Item>
                                    <NavDropdown.Item as={NavLink} to="/external-partners">
                                        <i className="bi bi-truck me-2"></i>External Partners
                                    </NavDropdown.Item>
                                </NavDropdown>
                                <Nav.Link as={NavLink} to="/orders" className="px-3 fw-medium">
                                    <i className="bi bi-receipt me-2"></i>Orders
                                </Nav.Link>
                            </Nav>
                            <Nav className="align-items-center">
                                <NavDropdown
                                    title={
                                        <div className="d-inline-flex align-items-center">
                                            {profilePic ? (
                                                <Image src={profilePic} roundedCircle style={{ width: 35, height: 35, objectFit: 'cover' }} className="border" />
                                            ) : (
                                                <div className="bg-secondary text-white rounded-circle d-flex justify-content-center align-items-center" style={{ width: 35, height: 35 }}>
                                                    <i className="bi bi-person-fill"></i>
                                                </div>
                                            )}
                                        </div>
                                    }
                                    id="user-nav-dropdown"
                                    align="end"
                                >
                                    <NavDropdown.Header>
                                        Role: <span className="badge bg-primary">{user?.userType}</span>
                                    </NavDropdown.Header>
                                    <NavDropdown.Item as={NavLink} to="/profile">
                                        <i className="bi bi-person-circle me-2"></i>My Profile
                                    </NavDropdown.Item>
                                    <NavDropdown.Item as={NavLink} to="/settings">
                                        <i className="bi bi-gear me-2"></i>Settings
                                    </NavDropdown.Item>
                                    <NavDropdown.Item onClick={() => this.setState({ showChangePasswordModal: true })}>
                                        <i className="bi bi-key me-2"></i>Change Password
                                    </NavDropdown.Item>
                                    <NavDropdown.Divider />
                                    <NavDropdown.Item onClick={this.handleLogoutClick} className="text-danger">
                                        <i className="bi bi-box-arrow-right me-2"></i>Logout
                                    </NavDropdown.Item>
                                </NavDropdown>
                            </Nav>
                        </Navbar.Collapse>
                    </Container>
                </Navbar>

                <Container fluid className="flex-grow-1 px-4">
                    {children}
                </Container>

                <ConfirmationModal
                    show={showLogoutConfirm}
                    onHide={() => this.setState({ showLogoutConfirm: false })}
                    onConfirm={this.handleLogoutConfirm}
                    title="Confirm Logout"
                    message="Are you sure you want to log out?"
                />

                <ChangePasswordModal
                    show={this.state.showChangePasswordModal}
                    onHide={() => this.setState({ showChangePasswordModal: false })}
                />

                <footer className="bg-white border-top py-3 mt-auto text-center text-muted">
                    <small>&copy; {new Date().getFullYear()} POS Application. All rights reserved.</small>
                </footer>
            </div>
        );
    }
}

export default withRouter(MainLayout);

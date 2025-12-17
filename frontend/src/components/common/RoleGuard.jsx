import React from 'react';
import { Navigate } from 'react-router-dom';
import { AuthService } from '../../utils/auth';

const RoleGuard = ({ children, allowedRoles }) => {
    const user = AuthService.getCurrentUser();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.userType)) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
                <div className="text-center">
                    <h1 className="display-1 fw-bold">403</h1>
                    <p className="fs-3">Access Denied</p>
                    <p className="lead">You do not have permission to view this page.</p>
                    <a href="/dashboard" className="btn btn-primary">Go Home</a>
                </div>
            </div>
        );
    }

    return children;
};

export default RoleGuard;

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthService } from '../../utils/auth';

const PrivateRoute = ({ children }) => {
    const isAuth = AuthService.isAuthenticated();
    const location = useLocation();

    if (!isAuth) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

export default PrivateRoute;

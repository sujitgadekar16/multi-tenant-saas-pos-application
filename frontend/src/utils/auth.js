export const AuthService = {
    login: (data) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
    },
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        if (userStr) return JSON.parse(userStr);
        return null;
    },
    getToken: () => {
        return localStorage.getItem('token');
    },
    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    },
    hasRole: (allowedRoles) => {
        const user = AuthService.getCurrentUser();
        if (!user) return false;
        // user.userType matches backend enum
        return allowedRoles.includes(user.userType);
    }
};

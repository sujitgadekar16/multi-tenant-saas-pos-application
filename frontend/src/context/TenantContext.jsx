import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const TenantContext = createContext();

export const useTenant = () => {
    const context = useContext(TenantContext);
    if (!context) {
        throw new Error('useTenant must be used within TenantProvider');
    }
    return context;
};

export const TenantProvider = ({ children }) => {
    const [tenant, setTenant] = useState(null);
    const [currency, setCurrency] = useState('INR'); // Default
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTenantInfo();
    }, []);

    const fetchTenantInfo = async () => {
        try {
            const { data } = await api.get('/tenants/current');
            setTenant(data);
            setCurrency(data.currency || 'INR');
        } catch (error) {
            console.error('Failed to fetch tenant info:', error);
            // Use default currency if fetch fails
            setCurrency('INR');
        } finally {
            setLoading(false);
        }
    };

    const value = {
        tenant,
        currency,
        loading,
        refreshTenant: fetchTenantInfo
    };

    return (
        <TenantContext.Provider value={value}>
            {children}
        </TenantContext.Provider>
    );
};

export const withTenant = (Component) => {
    return (props) => {
        const tenantContext = useTenant();
        return <Component {...props} tenantContext={tenantContext} />;
    };
};

export default TenantContext;

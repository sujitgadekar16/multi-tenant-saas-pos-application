import React, { Component } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

import LoginPage from './components/auth/LoginPage';
import DashboardScreen from './components/dashboard/DashboardScreen';
import UserList from './components/users/UserList';
import UserForm from './components/users/UserForm';
import UserProfile from './components/users/UserProfile';
import TenantList from './components/tenants/TenantList';
import TenantForm from './components/tenants/TenantForm';
import TenantSettings from './components/tenants/TenantSettings';
import CategoryList from './components/categories/CategoryList';
import CategoryForm from './components/categories/CategoryForm';
import ProductList from './components/products/ProductList';
import ProductForm from './components/products/ProductForm';
import TableList from './components/masterdata/TableList';
import TableForm from './components/masterdata/TableForm';
import PaymentMethodList from './components/masterdata/PaymentMethodList';
import PaymentMethodForm from './components/masterdata/PaymentMethodForm';
import ExternalPartnerList from './components/masterdata/ExternalPartnerList';
import ExternalPartnerForm from './components/masterdata/ExternalPartnerForm';
import OrderList from './components/orders/OrderList';

import PosScreen from './components/pos/PosScreen';

import PrivateRoute from './components/common/PrivateRoute';
import RoleGuard from './components/common/RoleGuard';
import { TenantProvider } from './context/TenantContext';

// Placeholder components
const Placeholder = ({ title }) => (
    <div className="p-5 text-center">
        <h1>{title}</h1>
        <p className="lead">Coming Soon...</p>
        <a href="/dashboard">Back to Dashboard</a>
    </div>
);

class App extends Component {
    render() {
        return (
            <TenantProvider>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />

                    <Route path="/" element={<Navigate to="/dashboard" replace />} />

                    <Route path="/dashboard" element={
                        <PrivateRoute>
                            <DashboardScreen />
                        </PrivateRoute>
                    } />

                    {/* User Routes */}
                    <Route path="/users" element={
                        <PrivateRoute>
                            <RoleGuard allowedRoles={['SUPER_ADMIN', 'COMPANY_ADMIN']}>
                                <UserList />
                            </RoleGuard>
                        </PrivateRoute>
                    } />
                    <Route path="/users/create" element={
                        <PrivateRoute>
                            <RoleGuard allowedRoles={['SUPER_ADMIN', 'COMPANY_ADMIN']}>
                                <UserForm />
                            </RoleGuard>
                        </PrivateRoute>
                    } />
                    <Route path="/users/edit/:id" element={
                        <PrivateRoute>
                            <RoleGuard allowedRoles={['SUPER_ADMIN', 'COMPANY_ADMIN']}>
                                <UserForm />
                            </RoleGuard>
                        </PrivateRoute>
                    } />
                    <Route path="/profile" element={
                        <PrivateRoute>
                            <UserProfile />
                        </PrivateRoute>
                    } />

                    {/* Tenant Routes */}
                    <Route path="/tenants" element={
                        <PrivateRoute>
                            <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                                <TenantList />
                            </RoleGuard>
                        </PrivateRoute>
                    } />
                    <Route path="/tenants/create" element={
                        <PrivateRoute>
                            <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                                <TenantForm />
                            </RoleGuard>
                        </PrivateRoute>
                    } />
                    <Route path="/tenants/edit/:id" element={
                        <PrivateRoute>
                            <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                                <TenantForm />
                            </RoleGuard>
                        </PrivateRoute>
                    } />
                    <Route path="/tenant-settings" element={
                        <PrivateRoute>
                            <TenantSettings />
                        </PrivateRoute>
                    } />

                    {/* Category Routes */}
                    <Route path="/categories" element={
                        <PrivateRoute>
                            <CategoryList />
                        </PrivateRoute>
                    } />
                    <Route path="/categories/create" element={
                        <PrivateRoute>
                            <CategoryForm />
                        </PrivateRoute>
                    } />
                    <Route path="/categories/edit/:id" element={
                        <PrivateRoute>
                            <CategoryForm />
                        </PrivateRoute>
                    } />

                    {/* Product Routes */}
                    <Route path="/products" element={
                        <PrivateRoute>
                            <ProductList />
                        </PrivateRoute>
                    } />
                    <Route path="/products/create" element={
                        <PrivateRoute>
                            <ProductForm />
                        </PrivateRoute>
                    } />
                    <Route path="/products/edit/:id" element={
                        <PrivateRoute>
                            <ProductForm />
                        </PrivateRoute>
                    } />

                    {/* Master Data Routes - Tables */}
                    <Route path="/tables" element={
                        <PrivateRoute>
                            <TableList />
                        </PrivateRoute>
                    } />
                    <Route path="/tables/create" element={
                        <PrivateRoute>
                            <TableForm />
                        </PrivateRoute>
                    } />
                    <Route path="/tables/edit/:id" element={
                        <PrivateRoute>
                            <TableForm />
                        </PrivateRoute>
                    } />

                    {/* Master Data Routes - Payment Methods */}
                    <Route path="/payment-methods" element={
                        <PrivateRoute>
                            <PaymentMethodList />
                        </PrivateRoute>
                    } />
                    <Route path="/payment-methods/create" element={
                        <PrivateRoute>
                            <PaymentMethodForm />
                        </PrivateRoute>
                    } />
                    <Route path="/payment-methods/edit/:id" element={
                        <PrivateRoute>
                            <PaymentMethodForm />
                        </PrivateRoute>
                    } />

                    {/* Master Data Routes - External Partners */}
                    <Route path="/external-partners" element={
                        <PrivateRoute>
                            <ExternalPartnerList />
                        </PrivateRoute>
                    } />
                    <Route path="/external-partners/create" element={
                        <PrivateRoute>
                            <ExternalPartnerForm />
                        </PrivateRoute>
                    } />
                    <Route path="/external-partners/edit/:id" element={
                        <PrivateRoute>
                            <ExternalPartnerForm />
                        </PrivateRoute>
                    } />

                    {/* POS Routes */}
                    <Route path="/pos" element={
                        <PrivateRoute>
                            <PosScreen />
                        </PrivateRoute>
                    } />

                    {/* Orders Route */}
                    <Route path="/orders" element={
                        <PrivateRoute>
                            <OrderList />
                        </PrivateRoute>
                    } />

                    {/* Placeholders */}
                    <Route path="/invoices" element={<Placeholder title="Invoices" />} />

                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>

                <ToastContainer position="top-right" autoClose={3000} />
            </TenantProvider>
        );
    }
}

export default App;

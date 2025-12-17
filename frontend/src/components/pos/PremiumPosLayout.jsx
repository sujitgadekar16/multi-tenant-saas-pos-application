import React, { useState, useEffect } from 'react';
import { Row, Col, Button, Badge } from 'react-bootstrap';
import TableGrid from './TableGrid';
import CartList from './CartList';
import CartPanel from './CartPanel';
import RecentOrderList from './RecentOrderList';
import { formatCurrency } from '../../utils/currency';
import api from '../../services/api';
import './PremiumPosLayout.css';

const PremiumPosLayout = (props) => {
    const {
        products,
        categories,
        tables,
        carts,
        activeCartType,
        selectedCart,
        onTableClick,
        onCartSelect,
        onProductClick,
        onCartTypeChange,
        onCartCreated,
        onRefreshCart,
        onOrderPlaced,
        onSplitCart,
        onViewBill,
        currency,
        currentUser,
        tenantName,
        tenantId,
        recentOrders,
        loadingRecentOrders
    } = props;

    // Local state for this layout's specific search & filter
    const [search, setSearch] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);

    // Filter Products
    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = selectedCategoryId ? p.categoryId === selectedCategoryId : true;
        return matchesSearch && matchesCategory;
    });

    const getCartTypeIcon = (type) => {
        switch (type) {
            case 'DINE_IN': return 'bi-shop';
            case 'CUSTOMER_PICKUP': return 'bi-bag-check';
            case 'INTERNAL_DELIVERY': return 'bi-person-badge';
            case 'EXTERNAL_DELIVERY': return 'bi-truck';
            case 'RECENT_ORDERS': return 'bi-clock-history';
            default: return 'bi-cart';
        }
    };

    return (
        <div className="premium-layout fade-in">
            {/* Main Content Area */}
            <div className="premium-main">

                {/* 1. Header Hero Section */}
                <header className="premium-header">
                    <div className="d-flex flex-column">
                        <h4 className="fw-bold mb-0 text-primary">
                            <i className="bi bi-gem me-2 text-warning"></i>
                            {tenantName}
                        </h4>
                        <small className="text-muted">Welcome back, {currentUser?.name}</small>
                    </div>

                    <div className="premium-search-bar">
                        <i className="bi bi-search search-icon-float"></i>
                        <input
                            type="text"
                            className="premium-search-input"
                            placeholder="What would you like to order?"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="d-flex gap-2">
                        {/* Status Badges or Quick Actions could go here */}
                        <div className="glass-card px-3 py-2 d-flex align-items-center text-success">
                            <div className="d-flex align-items-center gap-2">
                                <span className="p-1 bg-success rounded-circle"></span>
                                <small className="fw-bold">Online</small>
                            </div>
                        </div>
                    </div>
                </header>

                {/* 2. Category Chips */}
                <div className="category-scroll">
                    <div
                        className={`category-pill glass-card ${selectedCategoryId === null ? 'active' : ''}`}
                        onClick={() => setSelectedCategoryId(null)}
                    >
                        <i className="bi bi-grid-fill me-2"></i> All Items
                    </div>
                    {categories.map(cat => (
                        <div
                            key={cat.id}
                            className={`category-pill glass-card ${selectedCategoryId === cat.id ? 'active' : ''}`}
                            onClick={() => setSelectedCategoryId(cat.id)}
                        >
                            {cat.name}
                        </div>
                    ))}
                </div>

                {/* 3. Split Content Body */}
                <div className="premium-content-body">

                    {/* LEFT COLUMN: Tables/Carts + Products */}
                    <div className="premium-left-col custom-scroll">

                        {/* Tab Switcher */}
                        <div className="d-flex gap-3 mb-2">
                            {['DINE_IN', 'CUSTOMER_PICKUP', 'INTERNAL_DELIVERY', 'EXTERNAL_DELIVERY', 'RECENT_ORDERS'].map(type => (
                                <Button
                                    key={type}
                                    variant={activeCartType === type ? 'primary' : 'light'}
                                    className={`rounded-pill px-3 border-0 shadow-sm ${activeCartType === type ? '' : 'bg-white text-muted'}`}
                                    onClick={() => onCartTypeChange(type)}
                                    size="sm"
                                >
                                    <i className={`bi ${getCartTypeIcon(type)} me-2`}></i>
                                    {type.replace('_', ' ')}
                                </Button>
                            ))}
                        </div>

                        {/* Top Half: Context (Tables or Carts) */}
                        <div className="mb-4">
                            {activeCartType === 'DINE_IN' ? (
                                <TableGrid
                                    tables={tables}
                                    carts={carts}
                                    onTableClick={onTableClick}
                                    selectedCart={selectedCart}
                                />
                            ) : activeCartType === 'RECENT_ORDERS' ? (
                                <RecentOrderList
                                    orders={recentOrders}
                                    loading={loadingRecentOrders}
                                    onViewBill={onViewBill}
                                    currency={currency}
                                />
                            ) : (
                                <CartList
                                    cartType={activeCartType}
                                    carts={carts.filter(c => c.cartType === activeCartType)}
                                    selectedCart={selectedCart}
                                    onCartSelect={onCartSelect}
                                    onCartCreated={onCartCreated}
                                    tenantId={tenantId}
                                    currency={currency}
                                />
                            )}
                        </div>

                        {/* Bottom Half: Products (Only show if not Recents) */}
                        {activeCartType !== 'RECENT_ORDERS' && (
                            <div>
                                <div className="section-title">
                                    <i className="bi bi-menu-button-wide"></i> Menu Items
                                    <Badge bg="secondary" className="ms-2 rounded-pill opacity-50">
                                        {filteredProducts.length}
                                    </Badge>
                                </div>
                                {filteredProducts.length === 0 ? (
                                    <div className="text-center text-muted py-5 glass-card">
                                        <i className="bi bi-search display-4 opacity-50"></i>
                                        <p className="mt-3">No products match your search.</p>
                                    </div>
                                ) : (
                                    <div className="premium-product-grid">
                                        {filteredProducts.map((product, idx) => {
                                            const imageUrl = product.productImage
                                                ? `${api.defaults.baseURL}/products/${product.id}/image`
                                                : null;

                                            return (
                                                <div
                                                    key={product.id}
                                                    className="premium-product-card animate-in"
                                                    style={{ animationDelay: `${idx * 0.05}s` }}
                                                    onClick={() => onProductClick(product)}
                                                >
                                                    <div className="premium-product-img" style={imageUrl ? { background: 'transparent', padding: 0 } : {}}>
                                                        {imageUrl ? (
                                                            <img
                                                                src={imageUrl}
                                                                alt={product.name}
                                                                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                                                            />
                                                        ) : (
                                                            <i className="bi bi-basket2-fill"></i>
                                                        )}
                                                    </div>
                                                    <div className="fw-bold text-truncate px-2" title={product.name}>{product.name}</div>
                                                    <div className="premium-product-price text-primary">
                                                        {formatCurrency(product.sellingPrice || product.price, currency)}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* RIGHT COLUMN: Sidebar Cart */}
                    <aside className="premium-sidebar">
                        <div className="cart-glass-panel glass-card">
                            <CartPanel
                                cart={selectedCart}
                                tenantId={tenantId}
                                onRefresh={onRefreshCart}
                                onOrderPlaced={onOrderPlaced}
                                onSplitCart={onSplitCart}
                                currency={currency}
                            />
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default PremiumPosLayout;

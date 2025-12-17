import React, { useState } from 'react';
import { Button, Form, Badge, Dropdown, Row, Col } from 'react-bootstrap';
import { formatCurrency } from '../../utils/currency';
import CartPanel from './CartPanel';
import CreateCartModal from './CreateCartModal'; // Need this for creating carts
import RecentOrderList from './RecentOrderList';
import api from '../../services/api';
import './FlexPosLayout.css';

const FlexPosLayout = (props) => {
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
        tenantName,
        currency,
        currentUser
    } = props;

    // --- Configuration State ---
    const [viewConfig, setViewConfig] = useState({
        productView: 'GRID', // 'GRID', 'LIST'
        tableView: 'CARD',   // 'CARD', 'COMPACT' (Applies to Carts too)
        cartLayout: 'STANDARD', // 'STANDARD', 'COMPACT'
        cartPosition: 'RIGHT',
        showImages: true
    });

    const [search, setSearch] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [showCreateCartModal, setShowCreateCartModal] = useState(false);

    // --- Helpers ---
    const toggleProductView = () => setViewConfig(prev => ({ ...prev, productView: prev.productView === 'GRID' ? 'LIST' : 'GRID' }));
    const toggleTableView = () => setViewConfig(prev => ({ ...prev, tableView: prev.tableView === 'CARD' ? 'COMPACT' : 'CARD' }));
    const toggleImages = () => setViewConfig(prev => ({ ...prev, showImages: !prev.showImages }));
    const toggleCartLayout = () => setViewConfig(prev => ({ ...prev, cartLayout: prev.cartLayout === 'STANDARD' ? 'COMPACT' : 'STANDARD' }));

    // Filter Products
    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = selectedCategoryId ? p.categoryId === selectedCategoryId : true;
        return matchesSearch && matchesCategory;
    });

    // Cart Type Logic
    const cartTypes = ['DINE_IN', 'CUSTOMER_PICKUP', 'INTERNAL_DELIVERY', 'EXTERNAL_DELIVERY', 'RECENT_ORDERS'];

    return (
        <div className="flex-layout">

            {/* 1. Header */}
            <header className="flex-header">
                <div>
                    <h5 className="mb-0 fw-bold d-flex align-items-center gap-2">
                        <i className="bi bi-grid-1x2-fill text-primary"></i>
                        {tenantName}
                        <Badge bg="secondary" className="ms-2" style={{ fontSize: '0.7em' }}>Flex Mode</Badge>
                    </h5>
                    <small className="opacity-75">Logged in as {currentUser?.name}</small>
                </div>

                <div style={{ width: '300px' }}>
                    <Form.Control
                        type="text"
                        placeholder="Search items..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="rounded-pill border-0"
                    />
                </div>
            </header>

            {/* 2. Config Toolbar */}
            <div className="flex-toolbar">
                <button
                    className={`config-btn ${viewConfig.productView === 'GRID' ? 'active' : ''}`}
                    onClick={toggleProductView}
                    title="Toggle Product View"
                >
                    <i className={`bi ${viewConfig.productView === 'GRID' ? 'bi-grid-3x3' : 'bi-list-ul'}`}></i>
                    {viewConfig.productView === 'GRID' ? 'Grid' : 'List'}
                </button>

                <button
                    className={`config-btn ${viewConfig.tableView === 'CARD' ? 'active' : ''}`}
                    onClick={toggleTableView}
                    title="Toggle Card Style"
                >
                    <i className="bi bi-square"></i>
                    {viewConfig.tableView === 'CARD' ? 'Cards' : 'Compact'}
                </button>

                <button
                    className={`config-btn ${viewConfig.showImages ? 'active' : ''}`}
                    onClick={toggleImages}
                    title="Toggle Images"
                >
                    <i className={`bi ${viewConfig.showImages ? 'bi-image-fill' : 'bi-image'}`}></i>
                    Images
                </button>

                <button
                    className={`config-btn ${viewConfig.cartLayout === 'STANDARD' ? 'active' : ''}`}
                    onClick={toggleCartLayout}
                    title="Toggle Cart Layout"
                >
                    <i className={`bi ${viewConfig.cartLayout === 'STANDARD' ? 'bi-list-ul' : 'bi-list'}`}></i>
                    {viewConfig.cartLayout === 'STANDARD' ? 'Cart: Std' : 'Cart: Compact'}
                </button>

                <div className="vr mx-2"></div>
                {/* Better Cart Type Switcher - Icon based for compactness if needed, strict text for clarity */}
                {cartTypes.map(type => (
                    <button
                        key={type}
                        className={`config-btn ${activeCartType === type ? 'active' : ''}`}
                        onClick={() => onCartTypeChange(type)}
                        style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}
                    >
                        {type === 'DINE_IN' && <i className="bi bi-shop me-1"></i>}
                        {type === 'CUSTOMER_PICKUP' && <i className="bi bi-bag-check me-1"></i>}
                        {type === 'INTERNAL_DELIVERY' && <i className="bi bi-person-badge me-1"></i>}
                        {type === 'EXTERNAL_DELIVERY' && <i className="bi bi-truck me-1"></i>}
                        {type === 'RECENT_ORDERS' && <i className="bi bi-clock-history me-1"></i>}
                        {type.replace(/_/g, ' ').replace('CUSTOMER ', '').replace('RECENT ', '')}
                    </button>
                ))}
            </div>

            {/* 3. Main Body */}
            <div className="flex-body">

                {/* Left Content */}
                <div className="flex-content">

                    {/* Dynamic Table/Cart View */}
                    <div className="mb-4">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="opacity-75 mb-0 fw-bold">
                                {activeCartType === 'DINE_IN' && <><i className="bi bi-shop me-2"></i>Tables</>}
                                {activeCartType !== 'DINE_IN' && activeCartType !== 'RECENT_ORDERS' && <><i className="bi bi-cart me-2"></i>Active Carts</>}
                                {activeCartType === 'RECENT_ORDERS' && <><i className="bi bi-clock-history me-2"></i>Recent Orders</>}
                            </h6>
                            {activeCartType !== 'DINE_IN' && activeCartType !== 'RECENT_ORDERS' && (
                                <Button
                                    size="sm"
                                    variant="primary"
                                    onClick={() => setShowCreateCartModal(true)}
                                >
                                    <i className="bi bi-plus-lg me-1"></i> New Cart
                                </Button>
                            )}
                        </div>

                        {/* CONTENT RENDERER */}
                        {activeCartType === 'RECENT_ORDERS' ? (
                            <RecentOrderList
                                orders={props.recentOrders}
                                loading={props.loadingRecentOrders}
                                onViewBill={props.onViewBill}
                                currency={currency}
                            />
                        ) : activeCartType === 'DINE_IN' ? (
                            // --- TABLE RENDERER ---
                            <div className={viewConfig.tableView === 'CARD' ? 'row g-3' : 'd-flex flex-wrap gap-2'}>
                                {tables.map(table => {
                                    const activeCarts = carts.filter(c => c.tableId === table.id && c.isOpen);
                                    const isSelected = selectedCart && selectedCart.tableId === table.id;

                                    // Occupancy/Active Logic: Only count carts with value (Subtotal > 0)
                                    const activeOrders = activeCarts.filter(c => (c.subTotal || 0) > 0);
                                    const isOccupied = activeOrders.length > 0;
                                    const totalAmount = activeOrders.reduce((sum, c) => sum + (c.netAmount || 0), 0);
                                    const activeOrderCount = activeOrders.length;

                                    // Compact View
                                    if (viewConfig.tableView === 'COMPACT') {
                                        return (
                                            <Button
                                                key={table.id}
                                                variant={isSelected ? 'primary' : isOccupied ? 'danger' : 'outline-secondary'}
                                                size="sm"
                                                onClick={() => onTableClick(table)}
                                                className="px-3 position-relative"
                                            >
                                                {table.name}
                                                {isOccupied && (
                                                    <Badge bg="light" pill className="position-absolute top-0 start-100 translate-middle border" style={{ fontSize: '0.6em', color: '#000' }}>
                                                        !
                                                    </Badge>
                                                )}
                                            </Button>
                                        );
                                    }

                                    // Card View
                                    return (
                                        <div className="col-6 col-md-4 col-lg-3" key={table.id}>
                                            <div
                                                className={`flex-table-card ${isSelected ? 'selected' : ''} ${isOccupied ? 'occupied' : ''}`}
                                                onClick={() => onTableClick(table)}
                                            >
                                                {isOccupied && (
                                                    <div className="position-absolute top-0 end-0 m-2 d-flex flex-column align-items-end">
                                                        <Badge bg="danger" className="mb-1">
                                                            Occupied
                                                        </Badge>
                                                        <Badge bg="light" className="border" style={{ color: '#000' }}>
                                                            {formatCurrency(totalAmount, currency)}
                                                        </Badge>
                                                    </div>
                                                )}
                                                <h5 className="mb-1 mt-2">{table.name}</h5>
                                                <small className="text-muted">
                                                    {activeOrderCount} {activeOrderCount === 1 ? 'Order' : 'Orders'}
                                                </small>
                                            </div>
                                        </div>
                                    );
                                })}


                            </div>
                        ) : (
                            // --- GENERIC CART RENDERER (Pickup/Delivery) ---
                            // Uses same Card/Compact Config
                            <div className={viewConfig.tableView === 'CARD' ? 'row g-3' : 'd-flex flex-wrap gap-2'}>
                                {carts.filter(c => c.cartType === activeCartType).map(cart => {
                                    const isSelected = selectedCart && selectedCart.id === cart.id;

                                    // Data resolution
                                    let displayName = `Cart #${cart.id}`;
                                    let subText = '';
                                    if (activeCartType === 'CUSTOMER_PICKUP' && cart.customerName) subText = cart.customerName;
                                    else if (activeCartType === 'INTERNAL_DELIVERY' && cart.internalEmployeeName) subText = cart.internalEmployeeName;
                                    else if (activeCartType === 'EXTERNAL_DELIVERY' && cart.externalDeliveryPartnerName) subText = cart.externalDeliveryPartnerName;

                                    // Compact View
                                    if (viewConfig.tableView === 'COMPACT') {
                                        return (
                                            <Button
                                                key={cart.id}
                                                variant={isSelected ? 'primary' : 'outline-secondary'}
                                                size="sm"
                                                onClick={() => onCartSelect(cart)}
                                                className="px-3 text-truncate"
                                                style={{ maxWidth: '200px' }}
                                            >
                                                <i className="bi bi-cart me-1"></i>
                                                {subText || displayName}
                                            </Button>
                                        );
                                    }

                                    // Card View
                                    return (
                                        <div className="col-6 col-md-4 col-lg-3" key={cart.id}>
                                            <div
                                                className={`flex-table-card ${isSelected ? 'selected' : ''}`}
                                                onClick={() => onCartSelect(cart)}
                                            >
                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                    <span className="badge bg-secondary opacity-50">#{cart.id}</span>
                                                    <span className="fw-bold text-success">{formatCurrency(cart.netAmount, currency)}</span>
                                                </div>
                                                <h6 className="mb-1 text-truncate" title={subText || displayName}>
                                                    {subText || displayName}
                                                </h6>
                                                <small className="text-muted" style={{ fontSize: '0.7em' }}>
                                                    {new Date(cart.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </small>
                                            </div>
                                        </div>
                                    );
                                })}
                                {carts.filter(c => c.cartType === activeCartType).length === 0 && (
                                    <div className="col-12 py-4 text-center text-muted border border-dashed rounded bg-light">
                                        <p className="mb-0">No active carts. Click "New Cart" to create one.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Categories */}
                    <div className="d-flex gap-2 overflow-auto pb-2 mb-2" style={{ scrollbarWidth: 'none' }}>
                        <Button
                            variant={selectedCategoryId === null ? 'dark' : 'outline-secondary'}
                            size="sm"
                            className="rounded-pill px-3 flex-shrink-0"
                            onClick={() => setSelectedCategoryId(null)}
                        >
                            All
                        </Button>
                        {categories.map(cat => (
                            <Button
                                key={cat.id}
                                variant={selectedCategoryId === cat.id ? 'dark' : 'outline-secondary'}
                                size="sm"
                                className="rounded-pill px-3 flex-shrink-0"
                                onClick={() => setSelectedCategoryId(cat.id)}
                            >
                                {cat.name}
                            </Button>
                        ))}
                    </div>

                    {/* Products */}
                    <div className={viewConfig.productView === 'GRID' ? 'product-view-grid' : 'product-view-list'}>
                        {filteredProducts.map(product => {
                            const imageUrl = viewConfig.showImages && product.productImage
                                ? `${api.defaults.baseURL}/products/${product.id}/image`
                                : null;

                            return (
                                <div
                                    key={product.id}
                                    className="flex-product-card"
                                    onClick={() => onProductClick(product)}
                                >
                                    {viewConfig.showImages && (
                                        imageUrl ? (
                                            <img src={imageUrl} alt={product.name} loading="lazy" />
                                        ) : (
                                            <div style={{
                                                height: viewConfig.productView === 'LIST' ? '100%' : '120px',
                                                width: viewConfig.productView === 'LIST' ? '70px' : '100%',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                background: 'var(--flex-hover)'
                                            }}>
                                                <i className="bi bi-cup-straw text-muted fs-4"></i>
                                            </div>
                                        )
                                    )}

                                    <div className="flex-product-info">
                                        <div style={{ overflow: 'hidden' }}>
                                            <div className="fw-bold text-truncate" style={{ maxWidth: '100%' }} title={product.name}>{product.name}</div>
                                            {(viewConfig.productView === 'LIST' || !viewConfig.showImages) && (
                                                <small className="text-muted d-block text-truncate" style={{ fontSize: '0.75em' }}>{product.categoryName}</small>
                                            )}
                                        </div>
                                        <div className="text-primary fw-bold ms-2">
                                            {formatCurrency(product.sellingPrice || product.price, currency)}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right Sidebar */}
                <aside className="flex-sidebar">
                    <CartPanel
                        cartLayout={viewConfig.cartLayout}
                        cart={selectedCart}
                        tenantId={props.tenantId}
                        onRefresh={onRefreshCart}
                        onOrderPlaced={onOrderPlaced}
                        onSplitCart={onSplitCart}
                        currency={currency}
                    />
                </aside>

            </div>

            <CreateCartModal
                show={showCreateCartModal}
                cartType={activeCartType}
                tenantId={props.tenantId}
                onHide={() => setShowCreateCartModal(false)}
                onCartCreated={(cart) => {
                    setShowCreateCartModal(false);
                    onCartCreated(cart);
                }}
            />
        </div>
    );
};

export default FlexPosLayout;

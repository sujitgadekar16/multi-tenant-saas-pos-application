import React, { Component } from 'react';
import { Row, Col, Alert, Button } from 'react-bootstrap';
import { withRouter } from '../../utils/withRouter';
import { AuthService } from '../../utils/auth';
import { withTenant } from '../../context/TenantContext';
import TenantSelectorModal from './TenantSelectorModal';
import CartTypeTabs from './CartTypeTabs';
import TableGrid from './TableGrid';
import CartList from './CartList';
import ProductGrid from './ProductGrid';
import CartPanel from './CartPanel';
import FloatingCartButton from './FloatingCartButton';
import RecentOrderList from './RecentOrderList';
import BillModal from './BillModal';
import TableSelectionModal from './TableSelectionModal';
import api from '../../services/api';
import { toast } from 'react-toastify';
import PremiumPosLayout from './PremiumPosLayout';
import FlexPosLayout from './FlexPosLayout';
import PosSettingsModal from './PosSettingsModal';
import './PosScreen.css';

class PosScreen extends Component {
    constructor(props) {
        super(props);
        this.state = {
            currentUser: AuthService.getCurrentUser(),
            selectedTenantId: null,
            tenantName: 'POS Terminal',
            showTenantSelector: false,
            activeCartType: 'DINE_IN',
            selectedCart: null,
            tables: [],
            carts: [],
            products: [],
            categories: [],
            loading: true,
            isMobile: window.innerWidth < 992,
            showMobileCart: false,

            // Recent Orders
            recentOrders: [],
            loadingRecentOrders: false,

            // Bill Viewing
            showBillModal: false,
            billOrder: null,
            billItems: [],

            // Multi-Order Table Selection
            showTableSelectionModal: false,
            tableSelectionCarts: [],
            activeTable: null,

            // Layout & Settings
            layoutMode: 'STANDARD',
            showSettingsModal: false
        };
    }

    // ... (omitted methods to save tokens, assuming they match unchanged methods) ...


    handleLayoutChange = (layoutId) => {
        this.setState({ layoutMode: layoutId });
    }

    async componentDidMount() {
        const { currentUser } = this.state;

        if (currentUser.userType === 'SUPER_ADMIN') {
            this.setState({ showTenantSelector: true, loading: false });
        } else {
            this.setState({ selectedTenantId: currentUser.tenantId }, () => {
                this.loadPosData();
            });
        }

        window.addEventListener('resize', this.handleResize);
        document.body.style.overflow = 'hidden'; // Lock body scroll for full screen
    }

    componentWillUnmount() {
        window.removeEventListener('resize', this.handleResize);
        document.body.style.overflow = 'auto'; // Restore scroll
    }

    handleResize = () => {
        this.setState({ isMobile: window.innerWidth < 992 });
    }

    handleTenantSelect = (tenantId) => {
        this.setState({
            selectedTenantId: tenantId,
            showTenantSelector: false
        }, () => {
            this.loadPosData();
        });
    }

    loadPosData = async () => {
        const { selectedTenantId } = this.state;

        this.setState({ loading: true });

        try {
            const [productsRes, categoriesRes, tablesRes, cartsRes, tenantRes] = await Promise.all([
                api.get(`/products?tenantId=${selectedTenantId}&size=1000`),
                api.get(`/categories?tenantId=${selectedTenantId}&size=1000`),
                api.get(`/tables?tenantId=${selectedTenantId}&size=1000`),
                api.get(`/pos/carts?tenantId=${selectedTenantId}`),
                api.get(`/tenants/${selectedTenantId}`)
            ]);

            this.setState({
                products: productsRes.data.content || productsRes.data || [],
                categories: categoriesRes.data.content || categoriesRes.data || [],
                tables: tablesRes.data.content || tablesRes.data || [],
                carts: cartsRes.data || [],
                tenantName: tenantRes.data.name || 'POS Terminal',
                loading: false
            });
        } catch (error) {
            console.error('Error loading POS data:', error);
            toast.error('Failed to load POS data');
            this.setState({ loading: false });
        }
    }

    loadRecentOrders = async () => {
        const { selectedTenantId } = this.state;
        this.setState({ loadingRecentOrders: true });
        try {
            const { data } = await api.get('/pos/orders/recent', {
                params: { tenantId: selectedTenantId, page: 0, size: 20 }
            });
            this.setState({
                recentOrders: data.content,
                loadingRecentOrders: false
            });
        } catch (error) {
            console.error(error);
            toast.error('Failed to load recent orders');
            this.setState({ loadingRecentOrders: false });
        }
    }

    handleCartTypeChange = (cartType) => {
        this.setState({ activeCartType: cartType, selectedCart: null });
        if (cartType === 'RECENT_ORDERS') {
            this.loadRecentOrders();
        }
    }

    handleCartSelect = (cart) => {
        this.setState({ selectedCart: cart, showMobileCart: true });
    }

    handleTableClick = async (table) => {
        const { selectedTenantId, carts } = this.state;

        const activeCarts = carts.filter(c =>
            c.cartType === 'DINE_IN' &&
            c.tableId === table.id &&
            c.isOpen
        );

        if (activeCarts.length > 1) {
            this.setState({
                activeTable: table,
                tableSelectionCarts: activeCarts,
                showTableSelectionModal: true
            });
        } else if (activeCarts.length === 1) {
            this.setState({ selectedCart: activeCarts[0], showMobileCart: true });
        } else {
            try {
                const { data } = await api.post('/pos/carts', {
                    tenantId: selectedTenantId,
                    cartType: 'DINE_IN',
                    tableId: table.id
                });

                toast.success(`Cart created for ${table.name}`);
                await this.loadPosData();
                this.setState({ selectedCart: data, showMobileCart: true });
            } catch (error) {
                toast.error('Failed to create cart');
            }
        }
    }

    handleCreateNewOrderOnTable = async () => {
        const { activeTable, selectedTenantId } = this.state;
        if (!activeTable) return;

        try {
            const { data } = await api.post('/pos/carts', {
                tenantId: selectedTenantId,
                cartType: 'DINE_IN',
                tableId: activeTable.id
            });
            await this.loadPosData();
            this.setState({
                selectedCart: data,
                showMobileCart: true,
                showTableSelectionModal: false
            });
            toast.success('New order created');
        } catch (error) {
            toast.error('Failed to create new order');
        }
    }

    handleSplitCart = async (sourceCartId, items) => {
        try {
            const { data } = await api.post('/pos/carts/split', {
                sourceCartId,
                items
            });
            await this.loadPosData();
            // Select the new cart to allow editing (e.g. customer info)
            this.setState({ selectedCart: data });
            return data; // Return for caller if needed
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    handleCartCreated = async (cart) => {
        await this.loadPosData();
        this.setState({ selectedCart: cart, showMobileCart: true });
    }

    handleProductClick = async (product) => {
        const { selectedCart, selectedTenantId } = this.state;

        if (!selectedCart) {
            toast.warning('Please select or create a cart first');
            return;
        }

        try {
            await api.post(`/pos/carts/${selectedCart.id}/items`, {
                tenantId: selectedTenantId,
                cartId: selectedCart.id,
                productId: product.id,
                quantity: 1
            });

            toast.success(`${product.name} added`);
            await this.refreshCart();
        } catch (error) {
            toast.error('Failed to add item to cart');
        }
    }

    refreshCart = async () => {
        const { selectedCart } = this.state;
        if (!selectedCart) return;

        try {
            const { data } = await api.get(`/pos/carts/${selectedCart.id}`);
            this.setState({ selectedCart: data.cart });

            const { data: cartsData } = await api.get(`/pos/carts?tenantId=${this.state.selectedTenantId}`);
            this.setState({ carts: cartsData });

        } catch (error) {
            console.error('Error refreshing cart:', error);
        }
    }

    handleOrderPlaced = async () => {
        await this.loadPosData();
        this.setState({ selectedCart: null, showMobileCart: false });
        if (this.state.activeCartType === 'RECENT_ORDERS') {
            this.loadRecentOrders();
        }
    }

    handleViewBill = async (order) => {
        try {
            const { data } = await api.get(`/orders/${order.id}/items`);
            this.setState({
                billOrder: order,
                billItems: data,
                showBillModal: true
            });
        } catch (error) {
            toast.error('Failed to load bill items');
        }
    }

    handleLayoutToggle = () => {
        this.setState(prevState => ({
            layoutMode: prevState.layoutMode === 'STANDARD' ? 'PREMIUM' : 'STANDARD'
        }));
    }

    render() {
        const {
            showTenantSelector,
            activeCartType,
            selectedCart,
            tables,
            carts,
            products,
            categories,
            selectedTenantId,
            isMobile,
            showMobileCart,
            recentOrders,
            loadingRecentOrders,
            showBillModal,
            billOrder,
            billItems,
            layoutMode // New state
        } = this.state;

        if (showTenantSelector) {
            return (
                <TenantSelectorModal
                    show={showTenantSelector}
                    onSelect={this.handleTenantSelect}
                />
            );
        }

        if (!selectedTenantId) {
            return (
                <div className="d-flex align-items-center justify-content-center vh-100 bg-body text-body">
                    <div className="text-center">
                        <Alert variant="warning" className="mb-3">
                            Please select a tenant to continue
                        </Alert>
                        <Button
                            variant="secondary"
                            onClick={() => this.props.router.navigate('/dashboard')}
                        >
                            Back to Dashboard
                        </Button>
                    </div>
                </div>
            );
        }

        return (
            <React.Fragment>
                {/* Floating Layout Toggle */}
                {/* Floating Settings Button */}
                <Button
                    variant="dark"
                    className="layout-toggle-btn shadow-lg d-flex align-items-center justify-content-center"
                    style={{
                        position: 'fixed',
                        bottom: '20px',
                        left: '20px',
                        zIndex: 9999,
                        width: '50px',
                        height: '50px',
                        borderRadius: '50%'
                    }}
                    onClick={() => this.setState({ showSettingsModal: true })}
                    title="POS Settings & Layout"
                >
                    <i className="bi bi-palette-fill"></i>
                </Button>

                {layoutMode === 'PREMIUM' ? (
                    <PremiumPosLayout
                        products={products}
                        categories={categories}
                        tables={tables}
                        carts={carts}
                        activeCartType={activeCartType}
                        selectedCart={selectedCart}
                        onTableClick={this.handleTableClick}
                        onCartSelect={this.handleCartSelect}
                        onProductClick={this.handleProductClick}
                        onCartTypeChange={this.handleCartTypeChange}
                        onCartCreated={this.handleCartCreated}
                        onRefreshCart={this.refreshCart}
                        onOrderPlaced={this.handleOrderPlaced}
                        onSplitCart={this.handleSplitCart}
                        onViewBill={this.handleViewBill}
                        currency={this.props.tenantContext.currency}
                        currentUser={this.state.currentUser}
                        tenantName={this.state.tenantName}
                        tenantId={selectedTenantId}
                        recentOrders={recentOrders}
                        loadingRecentOrders={loadingRecentOrders}
                    />
                ) : layoutMode === 'FLEX' ? (
                    <FlexPosLayout
                        products={products}
                        categories={categories}
                        tables={tables}
                        carts={carts}
                        activeCartType={activeCartType}
                        selectedCart={selectedCart}
                        onTableClick={this.handleTableClick}
                        onCartSelect={this.handleCartSelect}
                        onProductClick={this.handleProductClick}
                        onCartTypeChange={this.handleCartTypeChange}
                        onCartCreated={this.handleCartCreated}
                        onRefreshCart={this.refreshCart}
                        onOrderPlaced={this.handleOrderPlaced}
                        onSplitCart={this.handleSplitCart}
                        onViewBill={this.handleViewBill}
                        currency={this.props.tenantContext.currency}
                        currentUser={this.state.currentUser}
                        tenantName={this.state.tenantName}
                        tenantId={selectedTenantId}
                        recentOrders={recentOrders}
                        loadingRecentOrders={loadingRecentOrders}
                    />
                ) : (
                    <div className="pos-screen" style={{ height: '100vh', overflow: 'hidden' }}>
                        {/* Custom Header */}
                        <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom bg-body border-secondary" style={{ height: '50px' }}>
                            <div className="d-flex align-items-center">
                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    className="me-3 d-flex align-items-center"
                                    onClick={() => this.props.router.navigate('/dashboard')}
                                >
                                    <i className="bi bi-arrow-left me-1"></i> Back
                                </Button>
                                <h6 className="mb-0 fw-bold">{this.state.tenantName}</h6>
                            </div>
                            {this.state.currentUser && (
                                <div className="text-muted small">
                                    {this.state.currentUser.name}
                                </div>
                            )}
                        </div>

                        <div style={{ flexShrink: 0 }}>
                            <CartTypeTabs
                                activeType={activeCartType}
                                onChange={this.handleCartTypeChange}
                            />
                        </div>

                        <div className="pos-container container-fluid p-0">
                            <Row className="g-0 h-100">
                                {/* Left Side */}
                                <Col lg={8} md={12} className="pos-left-panel">
                                    {/* Top Section (Tables/Carts/RecentOrders) */}
                                    <div style={{ height: '40vh', overflowY: 'auto', borderBottom: '1px solid var(--bs-border-color)' }}>
                                        {activeCartType === 'DINE_IN' ? (
                                            <TableGrid
                                                tables={tables}
                                                carts={carts}
                                                onTableClick={this.handleTableClick}
                                                selectedCart={selectedCart}
                                            />
                                        ) : activeCartType === 'RECENT_ORDERS' ? (
                                            <RecentOrderList
                                                orders={recentOrders}
                                                loading={loadingRecentOrders}
                                                activeOrder={billOrder}
                                                onSelectOrder={() => { }} // Could show details in cart panel but simpler just to stay read only
                                                onViewBill={this.handleViewBill}
                                                currency={this.props.tenantContext.currency}
                                            />
                                        ) : (
                                            <CartList
                                                cartType={activeCartType}
                                                carts={carts.filter(c => c.cartType === activeCartType)}
                                                selectedCart={selectedCart}
                                                onCartSelect={this.handleCartSelect}
                                                onCartCreated={this.handleCartCreated}
                                                tenantId={selectedTenantId}
                                                currency={this.props.tenantContext.currency}
                                            />
                                        )}
                                    </div>

                                    {/* Bottom Section (Products) */}
                                    <div style={{ height: 'calc(100% - 40vh - 50px)', overflowY: 'auto' }}>
                                        <ProductGrid
                                            products={products}
                                            categories={categories}
                                            onProductClick={this.handleProductClick}
                                            loading={this.state.loading}
                                            currency={this.props.tenantContext.currency}
                                        />
                                    </div>
                                </Col>

                                {/* Right Side */}
                                <Col
                                    lg={4}
                                    className={`pos-right-panel ${showMobileCart ? 'open' : ''}`}
                                >
                                    <div className="d-lg-none p-2 bg-light border-bottom text-end">
                                        <button
                                            className="btn btn-sm btn-secondary"
                                            onClick={() => this.setState({ showMobileCart: false })}
                                        >
                                            <i className="bi bi-chevron-down"></i> Hide Cart
                                        </button>
                                    </div>
                                    <CartPanel
                                        cart={selectedCart}
                                        tenantId={selectedTenantId}
                                        onRefresh={this.refreshCart}
                                        onOrderPlaced={this.handleOrderPlaced}
                                        onSplitCart={this.handleSplitCart}
                                        currency={this.props.tenantContext.currency}
                                    />
                                </Col>
                            </Row>
                        </div>

                        {isMobile && (
                            <FloatingCartButton
                                itemCount={selectedCart ? 1 : 0}
                                onClick={() => this.setState({ showMobileCart: !showMobileCart })}
                            />
                        )}
                    </div>
                )}

                {/* Shared Bill View Modal */}
                <BillModal
                    show={showBillModal}
                    onHide={() => this.setState({ showBillModal: false })}
                    order={billOrder}
                    items={billItems}
                    currency={this.props.tenantContext.currency}
                    tenantId={selectedTenantId}
                />

                <TableSelectionModal
                    show={this.state.showTableSelectionModal}
                    onHide={() => this.setState({ showTableSelectionModal: false })}
                    tableName={this.state.activeTable ? this.state.activeTable.name : ''}
                    carts={this.state.tableSelectionCarts}
                    onSelect={(cart) => this.setState({ selectedCart: cart, showMobileCart: true, showTableSelectionModal: false })}
                    onCreateNew={this.handleCreateNewOrderOnTable}
                    currency={this.props.tenantContext.currency}
                />

                <PosSettingsModal
                    show={this.state.showSettingsModal}
                    onHide={() => this.setState({ showSettingsModal: false })}
                    currentLayout={layoutMode}
                    onLayoutChange={this.handleLayoutChange}
                />
            </React.Fragment>
        );
    }
}

export default withRouter(withTenant(PosScreen));

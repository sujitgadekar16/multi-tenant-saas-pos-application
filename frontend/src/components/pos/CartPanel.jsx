import React, { Component } from 'react';
import { Card, Button, Spinner, Alert } from 'react-bootstrap';
import { AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { formatCurrency } from '../../utils/currency';
import { toast } from 'react-toastify';
import CartItemRow from './CartItemRow';
import DiscountPanel from './DiscountPanel';
import CustomerInfoForm from './CustomerInfoForm';
import BillModal from './BillModal';
import CheckoutModal from './CheckoutModal';
import SplitCartModal from './SplitCartModal';
import ConfirmationModal from '../common/ConfirmationModal';
import './CartPanel.css';

class CartPanel extends Component {
    constructor(props) {
        super(props);
        this.state = {
            items: [],
            loading: false,
            showBillModal: false,
            showCheckoutModal: false,
            showSplitModal: false,
            showDeleteModal: false
        };
    }

    componentDidUpdate(prevProps) {
        if (prevProps.cart !== this.props.cart) {
            this.loadItems();
        }
    }

    componentDidMount() {
        if (this.props.cart) {
            this.loadItems();
        }
    }

    loadItems = async () => {
        const { cart } = this.props;
        if (!cart) {
            this.setState({ items: [] });
            return;
        }

        this.setState({ loading: true });
        try {
            const { data } = await api.get(`/pos/carts/${cart.id}`);
            this.setState({ items: data.items, loading: false });
        } catch (error) {
            console.error(error);
            toast.error('Failed to load cart items');
            this.setState({ loading: false });
        }
    }

    handleUpdateItem = async (item, quantity) => {
        const { cart } = this.props;
        try {
            await api.put(`/pos/carts/${cart.id}/items/${item.id}`, {
                ...item,
                quantity: quantity
            });
            this.loadItems();
            this.props.onRefresh();
        } catch (error) {
            toast.error('Failed to update item');
        }
    }

    handleDeleteItem = async (item) => {
        const { cart } = this.props;
        try {
            await api.delete(`/pos/carts/${cart.id}/items/${item.id}`);
            toast.success('Item removed');
            this.loadItems();
            this.props.onRefresh();
        } catch (error) {
            toast.error('Failed to remove item');
        }
    }

    handleUpdateMeta = async (metaData) => {
        const { cart } = this.props;
        try {
            await api.put(`/pos/carts/${cart.id}/meta`, {
                ...cart,
                ...metaData
            });
            this.props.onRefresh();
            toast.success('Cart updated');
        } catch (error) {
            toast.error('Failed to update cart info');
        }
    }

    handleUpdateDiscount = async (discountAmount) => {
        this.handleUpdateMeta({ discountAmount });
    }

    handleCheckoutSuccess = () => {
        this.setState({ showCheckoutModal: false });
        this.props.onOrderPlaced();
    }

    handleSplitCart = async (itemsToMove) => {
        try {
            await this.props.onSplitCart(this.props.cart.id, itemsToMove);
            this.setState({ showSplitModal: false });
            toast.success('Cart split successfully');
        } catch (error) {
            console.error(error);
            toast.error('Failed to split cart');
        }
    }

    handleDeleteCart = () => {
        this.setState({ showDeleteModal: true });
    }

    executeDeleteCart = async () => {
        const { cart } = this.props;
        try {
            await api.delete(`/pos/carts/${cart.id}`);
            toast.success('Order cancelled');
            this.props.onOrderPlaced(); // Refresh data
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete order');
        }
    }

    render() {
        const { cart, onOrderPlaced, currency } = this.props;
        const { items, loading, showBillModal, showCheckoutModal } = this.state;

        if (!cart) {
            return (
                <div className="cart-panel h-100 d-flex flex-column justify-content-center align-items-center bg-body text-muted p-4">
                    <i className="bi bi-cart-x" style={{ fontSize: '3rem' }}></i>
                    <p className="mt-3">No Cart Selected</p>
                    <small>Select a table or create a cart to start</small>
                </div>
            );
        }

        return (
            <div className="cart-panel h-100 d-flex flex-column bg-body shadow-sm border-start">
                {/* Header */}
                <div className="cart-header p-3 border-bottom">
                    <div className="d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">
                            {cart.cartType === 'DINE_IN' ? (
                                <span><i className="bi bi-shop me-2"></i>Table {cart.tableName}</span>
                            ) : (
                                <span><i className="bi bi-cart me-2"></i>Cart #{cart.id}</span>
                            )}
                        </h5>
                        <div className="small text-muted">
                            {items.length} Items
                        </div>
                    </div>
                    {cart.customerName && (
                        <div className="small text-primary mt-1">
                            <i className="bi bi-person me-1"></i> {cart.customerName}
                        </div>
                    )}
                </div>

                {/* Items List */}
                <div className="cart-items flex-grow-1 overflow-auto p-0">
                    {loading ? (
                        <div className="text-center p-4">
                            <Spinner animation="border" size="sm" />
                        </div>
                    ) : items.length === 0 ? (
                        <div className="text-center p-5 text-muted">
                            Cart is empty
                        </div>
                    ) : (
                        <AnimatePresence>
                            {items.map(item => (
                                <CartItemRow
                                    key={item.id}
                                    item={item}
                                    onUpdate={this.handleUpdateItem}
                                    onDelete={this.handleDeleteItem}
                                    tenantId={cart.tenantId}
                                    currency={currency}
                                    layout={this.props.cartLayout}
                                />
                            ))}
                        </AnimatePresence>
                    )}
                </div>

                {/* Footer Controls */}
                <div className="cart-footer p-3 border-top">
                    <CustomerInfoForm
                        cart={cart}
                        onUpdate={this.handleUpdateMeta}
                    />

                    <DiscountPanel
                        cart={cart}
                        onUpdate={this.handleUpdateDiscount}
                    />

                    {/* Totals */}
                    <div className="totals mb-3">
                        <div className="d-flex justify-content-between small text-muted">
                            <span>Subtotal:</span>
                            <span>{formatCurrency(cart.subTotal, currency)}</span>
                        </div>
                        {cart.discountAmount > 0 && (
                            <div className="d-flex justify-content-between small text-success">
                                <span>Discount:</span>
                                <span>-{formatCurrency(cart.discountAmount, currency)}</span>
                            </div>
                        )}
                        {cart.deliveryCharge > 0 && (
                            <div className="d-flex justify-content-between small text-muted">
                                <span>Delivery Charge:</span>
                                <span>{formatCurrency(cart.deliveryCharge, currency)}</span>
                            </div>
                        )}
                        {(cart.cgstAmount + cart.sgstAmount) > 0 && (
                            <div className="d-flex justify-content-between small text-muted">
                                <span>Tax (CGST+SGST):</span>
                                <span>{formatCurrency(cart.cgstAmount + cart.sgstAmount, currency)}</span>
                            </div>
                        )}
                        <div className="d-flex justify-content-between fw-bold fs-5 mt-2 pt-2 border-top">
                            <span>Total:</span>
                            <span>{formatCurrency(cart.netAmount, currency)}</span>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="d-grid gap-2 d-md-flex">
                        <Button
                            variant="outline-secondary"
                            onClick={() => this.setState({ showBillModal: true })}
                            disabled={items.length === 0}
                        >
                            <i className="bi bi-printer"></i>
                        </Button>
                        <Button
                            variant="outline-danger"
                            onClick={this.handleDeleteCart}
                            title="Cancel Order"
                        >
                            <i className="bi bi-trash"></i>
                        </Button>
                        {cart.cartType === 'DINE_IN' && items.length > 0 && (
                            <Button
                                variant="outline-info"
                                className="flex-fill"
                                onClick={() => this.setState({ showSplitModal: true })}
                            >
                                <i className="bi bi-arrows-split me-2"></i> Split
                            </Button>
                        )}
                        <Button
                            variant="primary"
                            className="flex-fill"
                            onClick={() => this.setState({ showCheckoutModal: true })}
                            disabled={items.length === 0}
                        >
                            Place Order <i className="bi bi-arrow-right ms-2"></i>
                        </Button>
                    </div>
                </div>

                {/* Modals */}
                <BillModal
                    show={showBillModal}
                    cart={cart}
                    items={items}
                    onHide={() => this.setState({ showBillModal: false })}
                    currency={currency}
                    tenantId={this.props.tenantId}
                />

                <CheckoutModal
                    show={showCheckoutModal}
                    cart={cart}
                    onHide={() => this.setState({ showCheckoutModal: false })}
                    onSuccess={this.handleCheckoutSuccess}
                    currency={currency}
                />

                <SplitCartModal
                    show={this.state.showSplitModal}
                    onHide={() => this.setState({ showSplitModal: false })}
                    items={items}
                    onSplit={this.handleSplitCart}
                    currency={currency}
                />

                <ConfirmationModal
                    show={this.state.showDeleteModal}
                    onHide={() => this.setState({ showDeleteModal: false })}
                    onConfirm={this.executeDeleteCart}
                    title="Cancel Order"
                    message="Are you sure you want to cancel and delete this order? This action cannot be undone."
                    confirmText="Yes, Cancel Order"
                    confirmVariant="danger"
                />
            </div>
        );
    }
}

export default CartPanel;

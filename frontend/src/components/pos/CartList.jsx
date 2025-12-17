import React, { Component } from 'react';
import { Button, Row, Col, Card, Badge } from 'react-bootstrap';
import { formatCurrency } from '../../utils/currency';
import CreateCartModal from './CreateCartModal';
import './CartList.css';

class CartList extends Component {
    constructor(props) {
        super(props);
        this.state = {
            showCreateModal: false
        };
    }

    getCartIcon = (cartType) => {
        switch (cartType) {
            case 'CUSTOMER_PICKUP': return 'bi-bag-check';
            case 'INTERNAL_DELIVERY': return 'bi-person-badge';
            case 'EXTERNAL_DELIVERY': return 'bi-truck';
            default: return 'bi-cart';
        }
    }

    render() {
        const { cartType, carts, selectedCart, onCartSelect, onCartCreated, tenantId, currency } = this.props;
        const { showCreateModal } = this.state;

        const cartTypeLabels = {
            'CUSTOMER_PICKUP': 'Pickup',
            'INTERNAL_DELIVERY': 'Internal Delivery',
            'EXTERNAL_DELIVERY': 'External Delivery'
        };

        const iconClass = this.getCartIcon(cartType);

        return (
            <div className="cart-list-container p-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="mb-0">
                        <i className={`bi ${iconClass} me-2`}></i>
                        {cartTypeLabels[cartType]} Carts
                    </h5>
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={() => this.setState({ showCreateModal: true })}
                    >
                        <i className="bi bi-plus-circle me-2"></i>
                        New Cart
                    </Button>
                </div>

                <Row className="g-3">
                    {carts.length === 0 ? (
                        <Col xs={12} className="text-center text-muted py-5">
                            <div className="mb-3">
                                <i className={`bi ${iconClass}`} style={{ fontSize: '3rem', opacity: 0.5 }}></i>
                            </div>
                            <h6>No active carts found</h6>
                            <p>Create a new cart to get started</p>
                        </Col>
                    ) : (
                        carts.map(cart => {
                            const isSelected = selectedCart && selectedCart.id === cart.id;

                            // Determine display name based on type
                            let displayName = `Cart #${cart.id}`;
                            let subText = '';
                            let subIcon = '';

                            if (cartType === 'CUSTOMER_PICKUP' && cart.customerName) {
                                subText = cart.customerName;
                                subIcon = 'bi-person';
                            } else if (cartType === 'INTERNAL_DELIVERY' && cart.internalEmployeeName) {
                                subText = cart.internalEmployeeName;
                                subIcon = 'bi-person-badge';
                            } else if (cartType === 'EXTERNAL_DELIVERY' && cart.externalDeliveryPartnerName) {
                                subText = cart.externalDeliveryPartnerName;
                                subIcon = 'bi-truck';
                            }

                            return (
                                <Col key={cart.id} xs={6} sm={4} md={4} lg={3}>
                                    <Card
                                        className={`cart-card ${isSelected ? 'selected' : ''}`}
                                        onClick={() => onCartSelect(cart)}
                                    >
                                        <Card.Body className="text-center p-3">
                                            <div className="cart-icon mb-2">
                                                <i className={`bi ${iconClass}`}></i>
                                            </div>
                                            <div className="fw-bold text-truncate" title={displayName}>{displayName}</div>

                                            {subText && (
                                                <div className="text-muted small mt-1 text-truncate" title={subText}>
                                                    <i className={`bi ${subIcon} me-1`}></i>
                                                    {subText}
                                                </div>
                                            )}

                                            <div className="mt-2">
                                                <Badge bg="info" className="w-100">
                                                    {formatCurrency(cart.netAmount, currency)}
                                                </Badge>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            );
                        })
                    )}
                </Row>

                <CreateCartModal
                    show={showCreateModal}
                    cartType={cartType}
                    tenantId={tenantId}
                    onHide={() => this.setState({ showCreateModal: false })}
                    onCartCreated={(cart) => {
                        this.setState({ showCreateModal: false });
                        onCartCreated(cart);
                    }}
                />
            </div>
        );
    }
}

export default CartList;

import React from 'react';
import { Card, Badge, Button, Spinner } from 'react-bootstrap';
import { formatCurrency } from '../../utils/currency';
import './CartList.css'; // Reuse CartList styles

const RecentOrderList = ({ orders, loading, activeOrder, onSelectOrder, onViewBill, currency }) => {
    if (loading) {
        return (
            <div className="text-center p-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2 text-muted">Loading orders...</p>
            </div>
        );
    }

    if (!orders || orders.length === 0) {
        return (
            <div className="text-center p-5 text-muted">
                <i className="bi bi-receipt fs-1 mb-3 d-block"></i>
                <p>No recent orders found.</p>
            </div>
        );
    }

    return (
        <div className="cart-list-container">
            {orders.map(order => (
                <Card
                    key={order.id}
                    className={`cart-item mb-2 border-0 shadow-sm ${activeOrder && activeOrder.id === order.id ? 'active-cart' : ''}`}
                    onClick={() => onSelectOrder(order)}
                >
                    <Card.Body className="p-3">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <h6 className="mb-0 fw-bold text-truncate" style={{ maxWidth: '70%' }}>
                                {order.customerName || `Order #${order.orderNumber}`}
                            </h6>
                            <Badge bg="success" className="rounded-pill">
                                PAID
                            </Badge>
                        </div>

                        <div className="d-flex justify-content-between align-items-center text-muted small mb-2">
                            <span>
                                <i className="bi bi-shop me-1"></i>
                                {order.cartType.replace('_', ' ')}
                            </span>
                            <span>
                                {new Date(order.orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>

                        <div className="d-flex justify-content-between align-items-center mt-2 border-top pt-2">
                            <span className="fw-bold text-primary">{formatCurrency(order.netAmount, currency)}</span>
                            <Button
                                variant="outline-secondary"
                                size="sm"
                                className="py-0 px-2"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onViewBill(order);
                                }}
                            >
                                <i className="bi bi-printer"></i>
                            </Button>
                        </div>
                    </Card.Body>
                </Card>
            ))}
        </div>
    );
};

export default RecentOrderList;

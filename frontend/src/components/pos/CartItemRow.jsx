import React, { Component } from 'react';
import { Button, Form, Image } from 'react-bootstrap';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { formatCurrency } from '../../utils/currency';

class CartItemRow extends Component {
    render() {
        const { item, onUpdate, onDelete, currency, layout } = this.props;

        const imageUrl = `${api.defaults.baseURL}/products/${item.productId}/image`;

        return (
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="cart-item-row p-2 border-bottom d-flex align-items-center bg-body"
            >
                {/* Product Image */}
                {layout !== 'COMPACT' && (
                    <div className="me-2 rounded overflow-hidden" style={{ width: '50px', height: '50px', flexShrink: 0 }}>
                        <Image
                            src={imageUrl}
                            onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/50?text=IMG"; }}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    </div>
                )}

                {/* Details */}
                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="fw-bold text-truncate" title={item.productName}>
                        {item.productName}
                    </div>
                    <div className="text-muted small">
                        {formatCurrency(item.unitPrice, currency)}
                    </div>
                </div>

                {/* Quantity Controls */}
                <div className="d-flex align-items-center mx-2">
                    <Button
                        variant="outline-secondary"
                        size="sm"
                        className="p-0 d-flex align-items-center justify-content-center"
                        style={{ width: '24px', height: '24px' }}
                        onClick={() => onUpdate(item, Math.max(1, item.quantity - 1))}
                    >
                        <i className="bi bi-dash"></i>
                    </Button>

                    <Form.Control
                        type="number"
                        className="mx-1 text-center p-0"
                        style={{ width: '35px', height: '24px', fontSize: '0.9rem' }}
                        value={item.quantity}
                        onChange={(e) => {
                            const val = parseInt(e.target.value);
                            if (val > 0) onUpdate(item, val);
                        }}
                    />

                    <Button
                        variant="outline-secondary"
                        size="sm"
                        className="p-0 d-flex align-items-center justify-content-center"
                        style={{ width: '24px', height: '24px' }}
                        onClick={() => onUpdate(item, item.quantity + 1)}
                    >
                        <i className="bi bi-plus"></i>
                    </Button>
                </div>

                {/* Line Total & Delete */}
                <div className="text-end" style={{ width: '70px' }}>
                    <div className="fw-bold fs-6">
                        {formatCurrency(item.lineTotal, currency)}
                    </div>
                    <div
                        className="text-danger small"
                        style={{ cursor: 'pointer' }}
                        onClick={() => onDelete(item)}
                    >
                        <i className="bi bi-trash"></i> Remove
                    </div>
                </div>
            </motion.div>
        );
    }
}

export default CartItemRow;

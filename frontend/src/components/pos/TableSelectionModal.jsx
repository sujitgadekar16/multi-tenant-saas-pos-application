import React from 'react';
import { Modal, Button, ListGroup } from 'react-bootstrap';
import { formatCurrency } from '../../utils/currency';

const TableSelectionModal = ({ show, onHide, tableName, carts, onSelect, onCreateNew, currency }) => {
    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>Select Order - {tableName}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <div className="d-grid gap-2 mb-3">
                    <Button variant="outline-success" size="lg" onClick={onCreateNew}>
                        <i className="bi bi-plus-circle me-2"></i> Create New Order
                    </Button>
                </div>
                <hr />
                <h6 className="text-muted mb-2">Active Orders</h6>
                <ListGroup variant="flush">
                    {carts.map(cart => (
                        <ListGroup.Item
                            key={cart.id}
                            action
                            onClick={() => onSelect(cart)}
                            className="d-flex justify-content-between align-items-center"
                        >
                            <div>
                                <div className="fw-bold">
                                    {cart.customerName || 'Walk-in Customer'}
                                    {cart.customerPhone && <span className="text-muted small ms-2">({cart.customerPhone})</span>}
                                </div>
                                <div className="text-muted small">
                                    <i className="bi bi-clock me-1"></i>
                                    {new Date(cart.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    <span className="mx-2">•</span>
                                    {cart.totalItems} items
                                </div>
                            </div>
                            <div className="text-end">
                                <div className="fw-bold text-primary">{formatCurrency(cart.netAmount, currency)}</div>
                                <div className="small text-muted">Order #{cart.id}</div>
                            </div>
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>Close</Button>
            </Modal.Footer>
        </Modal>
    );
};

export default TableSelectionModal;

import React, { Component } from 'react';
import { Row, Col, Card, Badge } from 'react-bootstrap';
import './TableGrid.css';

class TableGrid extends Component {

    getActiveCartsForTable = (table) => {
        const { carts } = this.props;
        return carts.filter(cart =>
            cart.cartType === 'DINE_IN' &&
            cart.tableId === table.id &&
            cart.isOpen &&
            (cart.totalItems > 0 || cart.subTotal > 0)
        );
    }

    render() {
        const { tables, onTableClick, selectedCart } = this.props;

        return (
            <div className="table-grid-container p-3">
                <h5 className="mb-3">
                    <i className="bi bi-shop me-2"></i>
                    Select Table
                </h5>
                <Row className="g-3">
                    {tables.map(table => {
                        const activeCarts = this.getActiveCartsForTable(table);
                        const isOccupied = activeCarts.length > 0;
                        const activeCount = activeCarts.length;

                        // Check if currently selected cart belongs to this table
                        const isSelected = selectedCart && selectedCart.tableId === table.id;

                        return (
                            <Col key={table.id} xs={6} sm={4} md={3} lg={2}>
                                <Card
                                    className={`table-card ${isOccupied ? 'occupied' : 'free'} ${isSelected ? 'selected' : ''}`}
                                    onClick={() => onTableClick(table)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <Card.Body className="text-center p-3">
                                        <div className="table-icon mb-2">
                                            <i className="bi bi-table" style={{ fontSize: '2rem' }}></i>
                                        </div>
                                        <div className="table-name fw-bold">{table.name}</div>

                                        <div className="mt-2 d-flex justify-content-center gap-1">
                                            {isOccupied ? (
                                                activeCount > 1 ? (
                                                    <Badge bg="warning" text="dark">
                                                        {activeCount} Orders
                                                    </Badge>
                                                ) : (
                                                    <Badge bg="danger">Occupied</Badge>
                                                )
                                            ) : (
                                                <Badge bg="success">Free</Badge>
                                            )}
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        );
                    })}
                </Row>
            </div>
        );
    }
}

export default TableGrid;

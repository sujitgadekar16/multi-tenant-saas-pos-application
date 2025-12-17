import React, { Component } from 'react';
import { Modal, Button, Table, Form } from 'react-bootstrap';
import { formatCurrency } from '../../utils/currency';

class SplitCartModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            splitQuantities: {} // cartItemId -> quantity to move
        };
    }

    componentDidUpdate(prevProps) {
        if (prevProps.show !== this.props.show && this.props.show) {
            this.setState({ splitQuantities: {} });
        }
    }

    handleQuantityChange = (itemId, maxQty, value) => {
        let qty = parseInt(value);
        if (isNaN(qty) || qty < 0) qty = 0;
        if (qty > maxQty) qty = maxQty;

        this.setState(prevState => ({
            splitQuantities: {
                ...prevState.splitQuantities,
                [itemId]: qty
            }
        }));
    }

    handleSplit = () => {
        const { splitQuantities } = this.state;
        const itemsToMove = [];

        Object.keys(splitQuantities).forEach(key => {
            const qty = splitQuantities[key];
            if (qty > 0) {
                itemsToMove.push({
                    cartItemId: parseInt(key),
                    quantity: qty
                });
            }
        });

        if (itemsToMove.length === 0) {
            alert("Please select at least one item to split.");
            return;
        }

        this.props.onSplit(itemsToMove);
    }

    render() {
        const { show, onHide, items, currency } = this.props;
        const { splitQuantities } = this.state;

        return (
            <Modal show={show} onHide={onHide} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title>Split Table / Bill</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                    <p className="text-muted mb-3">
                        Select items and quantities to move to a <strong>new order</strong> for this table.
                        The new order will be separate.
                    </p>
                    <Table bordered hover>
                        <thead className="bg-light">
                            <tr>
                                <th>Item</th>
                                <th className="text-center">Price</th>
                                <th className="text-center">Total Qty</th>
                                <th className="text-center">Move Qty</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map(item => (
                                <tr key={item.id}>
                                    <td>{item.productName}</td>
                                    <td className="text-center">{formatCurrency(item.unitPrice, currency)}</td>
                                    <td className="text-center">{item.quantity}</td>
                                    <td style={{ width: '150px' }}>
                                        <div className="d-flex align-items-center justify-content-center">
                                            <Button
                                                variant="outline-secondary"
                                                size="sm"
                                                onClick={() => this.handleQuantityChange(item.id, item.quantity, (splitQuantities[item.id] || 0) - 1)}
                                            >-</Button>
                                            <Form.Control
                                                type="number"
                                                className="mx-2 text-center"
                                                style={{ width: '50px' }}
                                                value={splitQuantities[item.id] || 0}
                                                onChange={(e) => this.handleQuantityChange(item.id, item.quantity, e.target.value)}
                                                min="0"
                                                max={item.quantity}
                                            />
                                            <Button
                                                variant="outline-secondary"
                                                size="sm"
                                                onClick={() => this.handleQuantityChange(item.id, item.quantity, (splitQuantities[item.id] || 0) + 1)}
                                            >+</Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={this.handleSplit}>
                        Confirm Split
                    </Button>
                </Modal.Footer>
            </Modal>
        );
    }
}

export default SplitCartModal;

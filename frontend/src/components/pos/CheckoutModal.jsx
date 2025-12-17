import React, { Component } from 'react';
import { Modal, Button, Form, Spinner, Row, Col } from 'react-bootstrap';
import Select from 'react-select';
import api from '../../services/api';
import { formatCurrency } from '../../utils/currency';
import { toast } from 'react-toastify';
import './CheckoutModal.css';

class CheckoutModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            loading: false,
            paymentMethods: [],
            selectedPaymentMethod: null,
            markAsPaid: false,
            submitting: false
        };
    }

    componentDidUpdate(prevProps) {
        if (this.props.show && !prevProps.show) {
            this.loadPaymentMethods();
        }
    }

    loadPaymentMethods = async () => {
        this.setState({ loading: true });
        try {
            const { tenantId } = this.props.cart;
            const { data } = await api.get(`/payment-methods?tenantId=${tenantId}`);
            const methods = (data.content || data).map(pm => ({
                value: pm.id,
                label: pm.name
            }));
            this.setState({ paymentMethods: methods, loading: false });
        } catch (error) {
            console.error(error);
            toast.error('Failed to load payment methods');
            this.setState({ loading: false });
        }
    }

    handlePlaceOrder = async () => {
        const { cart, onSuccess } = this.props;
        const { selectedPaymentMethod, markAsPaid } = this.state;

        if (!selectedPaymentMethod) {
            toast.warning('Please select a payment method');
            return;
        }

        this.setState({ submitting: true });
        try {
            // First update cart with payment info
            const payload = {
                paymentMethodId: selectedPaymentMethod.value,
                isPaid: markAsPaid
            };

            // Call place order endpoint
            await api.post(`/pos/carts/${cart.id}/place-order`, payload);

            toast.success('Order placed successfully!');
            onSuccess();
        } catch (error) {
            console.error(error);
            toast.error('Failed to place order');
        } finally {
            this.setState({ submitting: false });
        }
    }

    render() {
        const { show, cart, onHide, currency } = this.props;
        const { paymentMethods, selectedPaymentMethod, markAsPaid, loading, submitting } = this.state;

        if (!cart) return null;

        return (
            <Modal show={show} onHide={onHide} centered backdrop="static">
                <Modal.Header closeButton>
                    <Modal.Title>
                        <i className="bi bi-wallet2 me-2"></i>
                        Checkout
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="text-center mb-4">
                        <small className="text-muted">Total Amount</small>
                        <h2 className="display-4 fw-bold">{formatCurrency(cart.netAmount, currency)}</h2>
                    </div>

                    {loading ? (
                        <div className="text-center py-4">
                            <Spinner animation="border" variant="primary" />
                        </div>
                    ) : (
                        <Form>
                            <Form.Group className="mb-4">
                                <Form.Label>Payment Method</Form.Label>
                                <Select
                                    classNamePrefix="react-select"
                                    options={paymentMethods}
                                    value={selectedPaymentMethod}
                                    onChange={opt => this.setState({ selectedPaymentMethod: opt })}
                                    placeholder="Select payment method..."
                                    className="payment-select"
                                />
                            </Form.Group>

                            <Form.Group className="mb-4 d-flex align-items-center">
                                {/* Wrapped in div to ensure layout stability */}
                                <div className="form-check custom-checkbox">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="mark-paid"
                                        checked={markAsPaid}
                                        onChange={(e) => this.setState({ markAsPaid: e.target.checked })}
                                        style={{ transform: 'scale(1.2)', marginRight: '10px', cursor: 'pointer' }}
                                    />
                                    <label className="form-check-label" htmlFor="mark-paid" style={{ cursor: 'pointer' }}>
                                        Mark as Paid
                                    </label>
                                </div>
                            </Form.Group>

                            {/* Replaced bg-light with border and transparent bg for theme compatibility */}
                            <div className="p-3 rounded mb-3 border border-secondary-subtle">
                                <Row className="small">
                                    <Col xs={6}>Subtotal:</Col>
                                    <Col xs={6} className="text-end">{formatCurrency(cart.subTotal, currency)}</Col>

                                    <Col xs={6}>Tax:</Col>
                                    <Col xs={6} className="text-end">{formatCurrency(cart.cgstAmount + cart.sgstAmount, currency)}</Col>

                                    {cart.discountAmount > 0 && (
                                        <>
                                            <Col xs={6}>Discount:</Col>
                                            <Col xs={6} className="text-end text-danger">-{formatCurrency(cart.discountAmount, currency)}</Col>
                                        </>
                                    )}

                                    {cart.deliveryCharge > 0 && (
                                        <>
                                            <Col xs={6}>Delivery:</Col>
                                            <Col xs={6} className="text-end">{formatCurrency(cart.deliveryCharge, currency)}</Col>
                                        </>
                                    )}

                                    <Col xs={12} className="border-top mt-2 pt-2 fw-bold">
                                        <div className="d-flex justify-content-between">
                                            <span>Payable:</span>
                                            <span>{formatCurrency(cart.netAmount, currency)}</span>
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </Form>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button
                        variant="success"
                        onClick={this.handlePlaceOrder}
                        disabled={submitting || loading || !selectedPaymentMethod}
                        className="px-4"
                    >
                        {submitting ? (
                            <>
                                <Spinner as="span" animation="border" size="sm" className="me-2" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <i className="bi bi-check-circle me-2"></i> Confirm Order
                            </>
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>
        );
    }
}

export default CheckoutModal;

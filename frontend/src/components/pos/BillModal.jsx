import React, { Component } from 'react';
import { Modal, Button, Table, Spinner } from 'react-bootstrap';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { formatCurrency } from '../../utils/currency';
import api from '../../services/api';
import './BillModal.css';

class BillModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            downloading: false
        };
        this.billRef = React.createRef();
    }

    handlePrint = () => {
        window.print();
    }

    handleDownloadPdf = async () => {
        const { cart, order } = this.props;
        const data = order || cart;
        const element = this.billRef.current;
        const filename = order ? `Order_${order.orderNumber}.pdf` : `Cart_${cart.id}.pdf`;

        if (!element) return;

        this.setState({ downloading: true });
        try {
            const canvas = await html2canvas(element, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(filename);
        } catch (error) {
            console.error('PDF generation failed', error);
        } finally {
            this.setState({ downloading: false });
        }
    }

    render() {
        const { show, cart, order, items, onHide } = this.props;
        const { downloading } = this.state;

        const data = order || cart;

        if (!data) return null;

        return (
            <Modal show={show} onHide={onHide} size="lg" className="bill-modal">
                <Modal.Header closeButton className="d-print-none">
                    <Modal.Title>{order ? 'Tax Invoice' : 'Order Preview'}</Modal.Title>
                </Modal.Header>

                <div ref={this.billRef} className="bg-white" data-bs-theme="light" style={{ color: 'black' }}>
                    <Modal.Body className="printable-area p-5">
                        <div className="text-center mb-4">
                            {this.props.tenantId && (
                                <img
                                    src={`${api.defaults.baseURL}/tenants/${this.props.tenantId}/logo`}
                                    alt="Logo"
                                    className="mb-3"
                                    style={{ maxHeight: '80px', maxWidth: '200px' }}
                                    onError={(e) => e.target.style.display = 'none'}
                                />
                            )}
                            <h3 className="fw-bold mb-1">{data.tenantName}</h3>
                            <p className="mb-0 text-secondary">{order ? 'Tax Invoice' : 'Receipt Estimate'}</p>
                        </div>

                        <div className="d-flex justify-content-between mb-4 small border-bottom pb-3">
                            <div>
                                <div><strong>Type:</strong> {(data.cartType || '').replace('_', ' ')}</div>
                                <div><strong>Date:</strong> {order ? new Date(order.orderTime).toLocaleString() : new Date().toLocaleString()}</div>
                                {data.tableName && <div><strong>Table:</strong> {data.tableName}</div>}
                            </div>
                            <div className="text-end">
                                {data.customerName && <div><strong>Customer:</strong> {data.customerName}</div>}
                                {data.customerPhone && <div><strong>Phone:</strong> {data.customerPhone}</div>}
                                {order ? (
                                    <div className="fw-bold mt-1">Order #: {order.orderNumber}</div>
                                ) : (
                                    <div><strong>Cart ID:</strong> #{data.id}</div>
                                )}
                            </div>
                        </div>

                        <Table size="sm" className="mb-4" style={{ color: 'black', borderColor: '#dee2e6' }}>
                            <thead style={{ backgroundColor: '#f2f2f2', color: 'black' }}>
                                <tr>
                                    <th style={{ color: 'black', fontWeight: 'bold' }}>Item</th>
                                    <th className="text-center" style={{ color: 'black', fontWeight: 'bold' }}>Qty</th>
                                    <th className="text-end" style={{ color: 'black', fontWeight: 'bold' }}>Price</th>
                                    <th className="text-end" style={{ color: 'black', fontWeight: 'bold' }}>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items && items.map((item, idx) => (
                                    <tr key={item.id || idx}>
                                        <td>{item.productName}</td>
                                        <td className="text-center">{item.quantity}</td>
                                        <td className="text-end">{formatCurrency(item.unitPrice, this.props.currency)}</td>
                                        <td className="text-end">{formatCurrency(item.lineTotal, this.props.currency)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>

                        <div className="row justify-content-end">
                            <div className="col-md-5">
                                <div className="d-flex justify-content-between mb-1">
                                    <span>Subtotal:</span>
                                    <span>{formatCurrency(data.subTotal, this.props.currency)}</span>
                                </div>
                                {data.discountAmount > 0 && (
                                    <div className="d-flex justify-content-between mb-1 text-danger">
                                        <span>Discount:</span>
                                        <span>-{formatCurrency(data.discountAmount, this.props.currency)}</span>
                                    </div>
                                )}
                                {data.deliveryCharge > 0 && (
                                    <div className="d-flex justify-content-between mb-1 text-muted">
                                        <span>Delivery Charge:</span>
                                        <span>{formatCurrency(data.deliveryCharge, this.props.currency)}</span>
                                    </div>
                                )}
                                {(data.cgstAmount + data.sgstAmount) > 0 && (
                                    <div className="d-flex justify-content-between mb-1 text-muted">
                                        <span>Tax (GST):</span>
                                        <span>{formatCurrency(data.cgstAmount + data.sgstAmount, this.props.currency)}</span>
                                    </div>
                                )}
                                <div className="d-flex justify-content-between border-top pt-2 mt-2 fw-bold fs-5">
                                    <span>Total:</span>
                                    <span>{formatCurrency(data.netAmount, this.props.currency)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="text-center mt-5 pt-4 border-top small" style={{ color: '#666' }}>
                            <p>Thank you for your business!</p>
                            <small>This is a computer generated invoice.</small>
                        </div>
                    </Modal.Body>
                </div>

                <Modal.Footer className="d-print-none">
                    <Button variant="secondary" onClick={onHide}>Close</Button>
                    <Button
                        variant="outline-primary"
                        onClick={this.handleDownloadPdf}
                        disabled={downloading}
                    >
                        {downloading ? <Spinner size="sm" /> : <i className="bi bi-file-earmark-pdf me-2"></i>}
                        Download PDF
                    </Button>
                    <Button variant="primary" onClick={this.handlePrint}>
                        <i className="bi bi-printer me-2"></i> Print
                    </Button>
                </Modal.Footer>
            </Modal>
        );
    }
}

export default BillModal;

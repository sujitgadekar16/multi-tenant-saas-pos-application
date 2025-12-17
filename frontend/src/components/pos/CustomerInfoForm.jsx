import React, { Component } from 'react';
import { Form, Accordion, Button } from 'react-bootstrap';

class CustomerInfoForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            name: '',
            phone: '',
            address: ''
        };
    }

    componentDidMount() {
        this.syncStateWithProps();
    }

    componentDidUpdate(prevProps) {
        if (prevProps.cart !== this.props.cart) {
            this.syncStateWithProps();
        }
    }

    syncStateWithProps = () => {
        const { cart } = this.props;
        if (cart) {
            this.setState({
                name: cart.customerName || '',
                phone: cart.customerPhone || '',
                address: cart.customerAddress || ''
            });
        }
    }

    handleSave = () => {
        const { name, phone, address } = this.state;
        this.props.onUpdate({
            customerName: name,
            customerPhone: phone,
            customerAddress: address
        });
    }

    render() {
        const { name, phone, address } = this.state;

        return (
            <Accordion className="customer-info-accordion mb-2">
                <Accordion.Item eventKey="0">
                    <Accordion.Header>
                        <i className="bi bi-person me-2"></i>
                        Customer Details
                        {name && <span className="ms-2 text-muted small">({name})</span>}
                    </Accordion.Header>
                    <Accordion.Body className="p-2">
                        <Form.Group className="mb-2">
                            <Form.Control
                                size="sm"
                                placeholder="Name"
                                value={name}
                                onChange={(e) => this.setState({ name: e.target.value })}
                            />
                        </Form.Group>
                        <Form.Group className="mb-2">
                            <Form.Control
                                size="sm"
                                placeholder="Phone"
                                value={phone}
                                onChange={(e) => this.setState({ phone: e.target.value })}
                            />
                        </Form.Group>
                        <Form.Group className="mb-2">
                            <Form.Control
                                as="textarea"
                                rows={2}
                                size="sm"
                                placeholder="Address"
                                value={address}
                                onChange={(e) => this.setState({ address: e.target.value })}
                            />
                        </Form.Group>
                        <Button size="sm" variant="outline-primary" className="w-100" onClick={this.handleSave}>
                            Update Customer Info
                        </Button>
                    </Accordion.Body>
                </Accordion.Item>
            </Accordion>
        );
    }
}

export default CustomerInfoForm;

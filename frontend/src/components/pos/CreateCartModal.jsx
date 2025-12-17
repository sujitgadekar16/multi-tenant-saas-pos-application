import React, { Component } from 'react';
import { Modal, Form, Button, Spinner } from 'react-bootstrap';
import Select from 'react-select';
import api from '../../services/api';
import { toast } from 'react-toastify';

class CreateCartModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            loading: false,
            partners: [],
            employees: [],
            formData: {
                customerName: '',
                customerPhone: '',
                customerAddress: '',
                internalEmployeeUserId: null,
                externalDeliveryPartnerId: null
            }
        };
    }

    componentDidUpdate(prevProps) {
        if (this.props.show && !prevProps.show) {
            this.loadDependencies();
        }
    }

    loadDependencies = async () => {
        const { cartType, tenantId } = this.props;

        try {
            if (cartType === 'INTERNAL_DELIVERY') {
                const { data } = await api.get(`/users?userType=EMPLOYEE&tenantId=${tenantId}`);
                const employees = (data.content || data).map(u => ({
                    value: u.id,
                    label: `${u.name} (${u.email})`
                }));
                this.setState({ employees });
            } else if (cartType === 'EXTERNAL_DELIVERY') {
                const { data } = await api.get(`/external-partners?tenantId=${tenantId}`);
                const partners = (data.content || data).map(p => ({
                    value: p.id,
                    label: p.name
                }));
                this.setState({ partners });
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to load dependencies');
        }
    }

    handleChange = (e) => {
        const { name, value } = e.target;
        this.setState(prevState => ({
            formData: { ...prevState.formData, [name]: value }
        }));
    }

    handleSubmit = async (e) => {
        e.preventDefault();
        const { cartType, tenantId } = this.props;
        const { formData } = this.state;

        this.setState({ loading: true });

        try {
            const payload = {
                tenantId,
                cartType,
                ...formData
            };

            const { data } = await api.post('/pos/carts', payload);
            toast.success('Cart created successfully');
            this.props.onCartCreated(data);
            this.resetForm();
        } catch (error) {
            console.error(error);
            toast.error('Failed to create cart');
            this.setState({ loading: false });
        }
    }

    resetForm = () => {
        this.setState({
            loading: false,
            formData: {
                customerName: '',
                customerPhone: '',
                customerAddress: '',
                internalEmployeeUserId: null,
                externalDeliveryPartnerId: null
            }
        });
    }

    render() {
        const { show, onHide, cartType } = this.props;
        const { loading, partners, employees, formData } = this.state;

        return (
            <Modal show={show} onHide={onHide} centered>
                <Modal.Header closeButton>
                    <Modal.Title>New {cartType.replace('_', ' ')} Cart</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={this.handleSubmit}>
                        {cartType === 'INTERNAL_DELIVERY' && (
                            <Form.Group className="mb-3">
                                <Form.Label>Select Employee</Form.Label>
                                <Select
                                    classNamePrefix="react-select"
                                    options={employees}
                                    onChange={opt => this.setState(prev => ({
                                        formData: { ...prev.formData, internalEmployeeUserId: opt ? opt.value : null }
                                    }))}
                                    placeholder="Search employee..."
                                    required
                                />
                            </Form.Group>
                        )}

                        {cartType === 'EXTERNAL_DELIVERY' && (
                            <Form.Group className="mb-3">
                                <Form.Label>Delivery Partner</Form.Label>
                                <Select
                                    classNamePrefix="react-select"
                                    options={partners}
                                    onChange={opt => this.setState(prev => ({
                                        formData: { ...prev.formData, externalDeliveryPartnerId: opt ? opt.value : null }
                                    }))}
                                    placeholder="Select partner..."
                                    required
                                />
                            </Form.Group>
                        )}

                        <Form.Group className="mb-3">
                            <Form.Label>Customer Name (Optional)</Form.Label>
                            <Form.Control
                                name="customerName"
                                value={formData.customerName}
                                onChange={this.handleChange}
                                placeholder="Enter name"
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Phone (Optional)</Form.Label>
                            <Form.Control
                                name="customerPhone"
                                value={formData.customerPhone}
                                onChange={this.handleChange}
                                placeholder="Enter phone"
                            />
                        </Form.Group>

                        {(cartType === 'INTERNAL_DELIVERY' || cartType === 'EXTERNAL_DELIVERY') && (
                            <Form.Group className="mb-3">
                                <Form.Label>Delivery Address</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={2}
                                    name="customerAddress"
                                    value={formData.customerAddress}
                                    onChange={this.handleChange}
                                    placeholder="Enter full address"
                                />
                            </Form.Group>
                        )}

                        <Button
                            variant="primary"
                            type="submit"
                            className="w-100"
                            disabled={loading}
                        >
                            {loading ? <Spinner as="span" animation="border" size="sm" /> : 'Create Cart'}
                        </Button>
                    </Form>
                </Modal.Body>
            </Modal>
        );
    }
}

export default CreateCartModal;

import React, { Component } from 'react';
import { Modal, Form, Button, Spinner } from 'react-bootstrap';
import api from '../../services/api';
import { toast } from 'react-toastify';

class TenantSelectorModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            tenants: [],
            selectedTenantId: '',
            loading: true
        };
    }

    async componentDidMount() {
        try {
            const { data } = await api.get('/tenants?size=1000');
            const tenants = data.content || data || [];
            this.setState({ tenants, loading: false });
        } catch (error) {
            toast.error('Failed to load tenants');
            this.setState({ loading: false });
        }
    }

    handleSubmit = (e) => {
        e.preventDefault();
        const { selectedTenantId } = this.state;

        if (!selectedTenantId) {
            toast.warning('Please select a tenant');
            return;
        }

        this.props.onSelect(parseInt(selectedTenantId));
    }

    render() {
        const { show } = this.props;
        const { tenants, selectedTenantId, loading } = this.state;

        return (
            <Modal show={show} backdrop="static" keyboard={false} centered>
                <Modal.Header>
                    <Modal.Title>
                        <i className="bi bi-building me-2"></i>
                        Select Tenant for POS
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {loading ? (
                        <div className="text-center py-4">
                            <Spinner animation="border" variant="primary" />
                        </div>
                    ) : (
                        <Form onSubmit={this.handleSubmit}>
                            <Form.Group className="mb-3">
                                <Form.Label>Tenant</Form.Label>
                                <Form.Select
                                    value={selectedTenantId}
                                    onChange={(e) => this.setState({ selectedTenantId: e.target.value })}
                                    required
                                >
                                    <option value="">Select Tenant...</option>
                                    {tenants.map(tenant => (
                                        <option key={tenant.id} value={tenant.id}>
                                            {tenant.id} - {tenant.name}
                                        </option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                            <Button variant="primary" type="submit" className="w-100">
                                <i className="bi bi-check-circle me-2"></i>
                                Continue to POS
                            </Button>
                        </Form>
                    )}
                </Modal.Body>
            </Modal>
        );
    }
}

export default TenantSelectorModal;

import React, { Component } from 'react';
import { Modal, Row, Col, Card, Form, Button } from 'react-bootstrap';

class PosSettingsModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            activeLayout: props.currentLayout || 'STANDARD'
        };
    }

    handleLayoutSelect = (layoutId) => {
        this.setState({ activeLayout: layoutId });
        this.props.onLayoutChange(layoutId);
    }

    render() {
        const { show, onHide } = this.props;
        const { activeLayout } = this.state;

        const layouts = [
            {
                id: 'STANDARD',
                name: 'Standard Layout',
                description: 'Classic, dense layout optimized for familiarity and efficiency.',
                icon: 'bi-grid-3x3',
                color: 'secondary'
            },
            {
                id: 'PREMIUM',
                name: 'Premium Layout',
                description: 'Modern, touch-friendly interface with glassmorphism and rich visuals.',
                icon: 'bi-gem',
                color: 'warning'
            },
            {
                id: 'FLEX',
                name: 'Flexible Layout',
                description: 'Customizable layout with toggleable views and display options.',
                icon: 'bi-grid-1x2',
                color: 'success'
            }
            // Future layouts can be added here
        ];

        return (
            <Modal show={show} onHide={onHide} centered size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>
                        <i className="bi bi-gear-fill me-2"></i>
                        POS Configuration
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <h5 className="mb-3">Interface Layout</h5>
                    <p className="text-muted small mb-4">
                        Choose the layout that best fits your workflow and device.
                        Changes apply immediately.
                    </p>

                    <Row className="g-3">
                        {layouts.map(layout => (
                            <Col md={6} key={layout.id}>
                                <Card
                                    className={`h-100 cursor-pointer ${activeLayout === layout.id ? 'border-primary bg-light' : ''}`}
                                    onClick={() => this.handleLayoutSelect(layout.id)}
                                    style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                                >
                                    <Card.Body className="d-flex align-items-start">
                                        <div className={`rounded-circle bg-${layout.color} bg-opacity-10 p-3 me-3`}>
                                            <i className={`bi ${layout.icon} text-${layout.color} fs-4`}></i>
                                        </div>
                                        <div>
                                            <div className="d-flex align-items-center mb-1">
                                                <h6 className="fw-bold mb-0">{layout.name}</h6>
                                                {activeLayout === layout.id && (
                                                    <span className="badge bg-primary ms-2">Active</span>
                                                )}
                                            </div>
                                            <p className="text-muted small mb-0">
                                                {layout.description}
                                            </p>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>

                    <hr className="my-4" />

                    <h5 className="mb-3">Display Settings</h5>
                    <Form.Check
                        type="switch"
                        id="dark-mode-switch"
                        label="Dark Mode (System Default)"
                        checked={document.body.classList.contains('dark-mode')}
                        disabled
                        className="mb-2"
                    />
                    <small className="text-muted">Currently managed by system theme settings.</small>

                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        );
    }
}

export default PosSettingsModal;

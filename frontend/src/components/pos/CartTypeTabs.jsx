import React, { Component } from 'react';
import { Nav } from 'react-bootstrap';
import './CartTypeTabs.css';

class CartTypeTabs extends Component {
    render() {
        const { activeType, onChange } = this.props;

        const cartTypes = [
            { key: 'DINE_IN', label: 'Dine In', icon: 'bi-shop' },
            { key: 'CUSTOMER_PICKUP', label: 'Pickup', icon: 'bi-bag-check' },
            { key: 'INTERNAL_DELIVERY', label: 'Internal Delivery', icon: 'bi-person-badge' },
            { key: 'EXTERNAL_DELIVERY', label: 'External Delivery', icon: 'bi-truck' },
            { key: 'RECENT_ORDERS', label: 'History', icon: 'bi-clock-history' }
        ];

        return (
            <div className="cart-type-tabs">
                <Nav variant="tabs" activeKey={activeType} className="pos-tabs">
                    {cartTypes.map(type => (
                        <Nav.Item key={type.key}>
                            <Nav.Link
                                eventKey={type.key}
                                onClick={() => onChange(type.key)}
                                className={activeType === type.key ? 'active' : ''}
                            >
                                <i className={`bi ${type.icon} me-2`}></i>
                                {type.label}
                            </Nav.Link>
                        </Nav.Item>
                    ))}
                </Nav>
            </div>
        );
    }
}

export default CartTypeTabs;

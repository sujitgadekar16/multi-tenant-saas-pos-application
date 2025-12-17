import React, { Component } from 'react';
import { Button, Badge } from 'react-bootstrap';
import { motion } from 'framer-motion';

class FloatingCartButton extends Component {
    render() {
        const { itemCount, onClick } = this.props;

        if (window.innerWidth >= 992) return null; // Only for mobile/tablet

        return (
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    zIndex: 1050
                }}
            >
                <Button
                    variant="primary"
                    className="rounded-circle shadow-lg d-flex align-items-center justify-content-center"
                    style={{ width: '60px', height: '60px' }}
                    onClick={onClick}
                >
                    <i className="bi bi-cart-fill" style={{ fontSize: '1.5rem' }}></i>
                    {itemCount > 0 && (
                        <Badge
                            bg="danger"
                            pill
                            className="position-absolute top-0 start-100 translate-middle"
                        >
                            {itemCount}
                        </Badge>
                    )}
                </Button>
            </motion.div>
        );
    }
}

export default FloatingCartButton;

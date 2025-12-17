import React, { Component } from 'react';
import { Card } from 'react-bootstrap';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { formatCurrency } from '../../utils/currency';

class ProductCard extends Component {
    render() {
        const { product, onClick, currency } = this.props;

        // Use placeholder or actual image
        const imageUrl = product.productImage
            ? `${api.defaults.baseURL}/products/${product.id}/image`
            : null;

        return (
            <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onClick(product)}
                style={{ height: '100%' }}
            >
                <Card className="h-100 shadow-sm border-0 product-card overflow-hidden">
                    <div className="product-img-wrapper" style={{ height: '120px', backgroundColor: '#f8f9fa', position: 'relative' }}>
                        {imageUrl ? (
                            <Card.Img
                                variant="top"
                                src={imageUrl}
                                style={{ height: '100%', objectFit: 'cover' }}
                            />
                        ) : (
                            <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                                <i className="bi bi-image" style={{ fontSize: '2rem' }}></i>
                            </div>
                        )}
                        <div className="price-tag position-absolute bottom-0 end-0 bg-dark text-white px-2 py-1 m-2 rounded small">
                            {formatCurrency(product.sellingPrice, currency)}
                        </div>
                    </div>
                    <Card.Body className="p-2 d-flex flex-column">
                        <div className="product-category text-uppercase text-muted" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>
                            {product.categoryName}
                        </div>
                        <h6 className="product-name fw-bold mb-1 text-truncate" title={product.name}>
                            {product.name}
                        </h6>
                    </Card.Body>
                </Card>
            </motion.div>
        );
    }
}

export default ProductCard;

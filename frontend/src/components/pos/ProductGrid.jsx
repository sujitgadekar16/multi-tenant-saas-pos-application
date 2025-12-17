import React, { Component } from 'react';
import { Form, InputGroup, Spinner } from 'react-bootstrap';
import Select from 'react-select';
import ProductCard from './ProductCard';
import './ProductGrid.css';

class ProductGrid extends Component {
    constructor(props) {
        super(props);
        this.state = {
            search: '',
            selectedCategory: null
        };
    }

    render() {
        const { products, categories, onProductClick, loading, currency } = this.props;
        const { search, selectedCategory } = this.state;

        // Filter logic
        const filteredProducts = products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = selectedCategory ? p.categoryId === selectedCategory.value : true;
            return matchesSearch && matchesCategory;
        });

        // Category options for select
        const categoryOptions = categories.map(c => ({ value: c.id, label: c.name }));

        return (
            <div className="product-grid-container d-flex flex-column h-100 p-3">
                {/* Search & Filter Header */}
                <div className="filter-area mb-3">
                    <div className="row g-2">
                        <div className="col-md-7">
                            <InputGroup>
                                <InputGroup.Text className="border-end-0">
                                    <i className="bi bi-search text-muted"></i>
                                </InputGroup.Text>
                                <Form.Control
                                    placeholder="Search products..."
                                    className="border-start-0 ps-0"
                                    value={search}
                                    onChange={(e) => this.setState({ search: e.target.value })}
                                />
                            </InputGroup>
                        </div>
                        <div className="col-md-5">
                            <Select
                                classNamePrefix="react-select"
                                options={categoryOptions}
                                isClearable
                                placeholder="All Categories"
                                onChange={(opt) => this.setState({ selectedCategory: opt })}
                                value={selectedCategory}
                            />
                        </div>
                    </div>
                </div>

                {/* Products Grid */}
                <div className="flex-grow-1 overflow-auto">
                    {loading ? (
                        <div className="d-flex justify-content-center align-items-center h-50">
                            <Spinner animation="border" variant="primary" />
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="text-center text-muted mt-5">
                            <i className="bi bi-search" style={{ fontSize: '2rem' }}></i>
                            <p className="mt-2">No products found</p>
                        </div>
                    ) : (
                        <div className="product-grid">
                            {filteredProducts.map(product => (
                                <div key={product.id} className="product-grid-item fade-in">
                                    <ProductCard
                                        product={product}
                                        onClick={onProductClick}
                                        currency={currency}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        );
    }
}

export default ProductGrid;

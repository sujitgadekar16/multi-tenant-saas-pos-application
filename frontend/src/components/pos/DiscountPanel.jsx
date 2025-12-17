import React, { Component } from 'react';
import { Form, InputGroup, Button } from 'react-bootstrap';

class DiscountPanel extends Component {
    constructor(props) {
        super(props);
        this.state = {
            discount: props.cart ? props.cart.discountAmount : 0
        };
    }

    componentDidUpdate(prevProps) {
        if (prevProps.cart !== this.props.cart) {
            this.setState({ discount: this.props.cart ? this.props.cart.discountAmount : 0 });
        }
    }

    handleApply = () => {
        const { discount } = this.state;
        this.props.onUpdate(parseFloat(discount) || 0);
    }

    render() {
        const { discount } = this.state;

        return (
            <div className="discount-panel bg-light p-2 rounded mb-2">
                <InputGroup size="sm">
                    <InputGroup.Text>
                        <i className="bi bi-tag"></i>
                    </InputGroup.Text>
                    <Form.Control
                        type="number"
                        placeholder="Discount Amount"
                        value={discount}
                        onChange={(e) => this.setState({ discount: e.target.value })}
                        onBlur={this.handleApply}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') this.handleApply();
                        }}
                    />
                    <Button variant="outline-secondary" onClick={this.handleApply}>
                        Apply
                    </Button>
                </InputGroup>
            </div>
        );
    }
}

export default DiscountPanel;

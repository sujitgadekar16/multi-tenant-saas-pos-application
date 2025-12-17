import React, { Component } from 'react';
import Select from 'react-select';
import { Card } from 'react-bootstrap';
import { motion } from 'framer-motion';

class TenantSelector extends Component {
    render() {
        const { tenants, selectedTenantId, onSelect, loading } = this.props;

        const options = tenants.map(t => ({
            value: t.id,
            label: t.name
        }));

        const customStyles = {
            control: (provided, state) => ({
                ...provided,
                borderRadius: '12px',
                border: '1px solid #e9ecef',
                boxShadow: state.isFocused ? '0 0 0 2px rgba(102, 126, 234, 0.2)' : 'none',
                padding: '4px',
                backgroundColor: 'rgba(255,255,255,0.9)',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.2s',
                ':hover': {
                    borderColor: '#ced4da'
                }
            }),
            option: (provided, state) => ({
                ...provided,
                backgroundColor: state.isSelected ? '#667eea' : 'white',
                color: state.isSelected ? 'white' : 'black',
                padding: '10px 15px',
                cursor: 'pointer',
                ':hover': {
                    backgroundColor: state.isSelected ? '#667eea' : '#f8f9fa',
                    color: state.isSelected ? 'white' : 'black'
                }
            }),
            placeholder: (provided) => ({
                ...provided,
                color: '#adb5bd'
            })
        };

        return (
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-4"
            >
                <div className="d-flex align-items-center">
                    <div className="me-3 p-3 rounded-4 shadow-sm text-white" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                        <i className="bi bi-buildings-fill fs-4"></i>
                    </div>
                    <div className="flex-grow-1">
                        <div className="text-muted small fw-bold mb-1 text-uppercase" style={{ letterSpacing: '0.5px' }}>Active Workspace</div>
                        <Select
                            options={options}
                            isLoading={loading}
                            styles={customStyles}
                            value={options.find(o => o.value === selectedTenantId) || null}
                            onChange={(opt) => onSelect(opt ? opt.value : null)}
                            placeholder="Select Tenant to View..."
                            isClearable
                            className="fw-bold"
                        />
                    </div>
                </div>
            </motion.div>
        );
    }
}

export default TenantSelector;

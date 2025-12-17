import React, { Component } from 'react';
import { Card } from 'react-bootstrap';
import { motion } from 'framer-motion';

class KpiCard extends Component {
    render() {
        const { title, value, icon, color = 'primary', subLabel, loading } = this.props;

        const gradients = {
            primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            success: 'linear-gradient(135deg, #2af598 0%, #009efd 100%)',
            warning: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
            info: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
            danger: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)',
            dark: 'linear-gradient(135deg, #434343 0%, black 100%)'
        };

        const bg = gradients[color] || gradients.primary;

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0,0,0,0.2)" }}
                className="h-100"
            >
                <Card className="border-0 text-white h-100 shadow-sm position-relative overflow-hidden" style={{ background: bg, borderRadius: '16px' }}>

                    {/* Decorative Circle */}
                    <div style={{
                        position: 'absolute',
                        top: '-20px',
                        right: '-20px',
                        width: '100px',
                        height: '100px',
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.1)'
                    }}></div>

                    <Card.Body className="d-flex align-items-center justify-content-between p-4">
                        <div>
                            <h6 className="text-white-50 text-uppercase mb-2 fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>{title}</h6>
                            {loading ? (
                                <div className="spinner-border spinner-border-sm text-white" role="status"></div>
                            ) : (
                                <h2 className="fw-bold mb-0" style={{ fontSize: '2.5rem' }}>{value}</h2>
                            )}
                            {subLabel && <div className="mt-2 small text-white-50">{subLabel}</div>}
                        </div>
                        <div className="rounded-circle bg-white bg-opacity-25 p-3 d-flex align-items-center justify-content-center" style={{ width: '64px', height: '64px' }}>
                            <i className={`bi ${icon} fs-2 text-white`}></i>
                        </div>
                    </Card.Body>
                </Card>
            </motion.div>
        );
    }
}

export default KpiCard;

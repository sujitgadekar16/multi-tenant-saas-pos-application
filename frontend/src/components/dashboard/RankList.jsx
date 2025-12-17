import React from 'react';
import { Card, Table } from 'react-bootstrap';
import { motion } from 'framer-motion';

const RankList = ({ title, items, renderItem, icon, color = 'primary', loading }) => {

    // Fallback RGBA colors to ensure transparency works if BS5 opacity classes fail
    const bgColors = {
        primary: 'rgba(13, 110, 253, 0.1)',
        secondary: 'rgba(108, 117, 125, 0.1)',
        success: 'rgba(25, 135, 84, 0.1)',
        danger: 'rgba(220, 53, 69, 0.1)',
        warning: 'rgba(255, 193, 7, 0.1)',
        info: 'rgba(13, 202, 240, 0.1)',
        dark: 'rgba(33, 37, 41, 0.1)'
    };
    const bgStyle = bgColors[color] || bgColors.primary;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="h-100">
            <Card className="border-0 shadow-sm h-100" style={{ borderRadius: '16px', overflow: 'hidden' }}>
                <Card.Header className="bg-transparent border-0 pt-4 px-4 pb-0">
                    <div className="d-flex align-items-center mb-3">
                        <div className={`p-2 rounded-3 text-${color} me-3`} style={{ backgroundColor: bgStyle }}>
                            <i className={`bi ${icon} fs-5`}></i>
                        </div>
                        <h6 className="mb-0 fw-bold text-uppercase" style={{ letterSpacing: '0.5px' }}>{title}</h6>
                    </div>
                </Card.Header>
                <Card.Body className="p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border spinner-border-sm text-secondary" role="status"></div>
                        </div>
                    ) : (
                        <div className="table-responsive" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                            <Table className="mb-0 align-middle table-hover" hover>
                                <tbody>
                                    {items && items.length > 0 ? items.map((item, idx) => (
                                        <tr key={idx} style={{ transition: 'background 0.2s' }}>
                                            <td style={{ width: '50px' }} className="ps-4">
                                                <div className={`rounded-circle border border-${idx < 3 ? color : 'secondary'} d-flex align-items-center justify-content-center fw-bold small text-${idx < 3 ? color : 'secondary'}`} style={{ width: '28px', height: '28px' }}>
                                                    {idx + 1}
                                                </div>
                                            </td>
                                            {renderItem(item)}
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="10" className="text-center py-5 text-muted small">
                                                <i className="bi bi-inbox fs-4 d-block mb-2 opacity-50"></i>
                                                Checking Data...
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        </div>
                    )}
                </Card.Body>
            </Card>
        </motion.div>
    );
};

export default RankList;

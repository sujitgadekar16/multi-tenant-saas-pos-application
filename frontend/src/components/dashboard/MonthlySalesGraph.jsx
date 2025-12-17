import React, { Component } from 'react';
import { Card, Form } from 'react-bootstrap';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';
import { getCurrencySymbol, formatCurrency } from '../../utils/currency';

class MonthlySalesGraph extends Component {
    render() {
        const { data, year, onYearChange, loading, currency } = this.props;

        // Map month numbers to names
        const monthNames = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        // Merge with all months to ensure X-Axis is complete even if no data
        const fullData = [];
        for (let i = 1; i <= 12; i++) {
            const existing = data ? data.find(d => d.month === i) : null;
            fullData.push(existing ? { ...existing, monthName: monthNames[i] } : { month: i, monthName: monthNames[i], totalNet: 0, totalTax: 0, totalDiscount: 0 });
        }

        const currentYear = new Date().getFullYear();
        const years = [];
        for (let i = currentYear - 5; i <= currentYear + 5; i++) {
            years.push(i);
        }
        years.sort((a, b) => b - a);

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="h-100"
            >
                <Card className="border-0 shadow-sm h-100" style={{ borderRadius: '16px' }}>
                    <Card.Header className="bg-transparent border-0 d-flex justify-content-between align-items-center pt-4 px-4">
                        <div className="d-flex align-items-center">
                            <div className="rounded p-2 text-primary me-3" style={{ backgroundColor: 'rgba(13, 110, 253, 0.1)' }}>
                                <i className="bi bi-graph-up-arrow fs-5"></i>
                            </div>
                            <div>
                                <h5 className="mb-0 fw-bold">Revenue Analytics</h5>
                                <small className="text-muted">Net Amount vs Tax vs Discount</small>
                            </div>
                        </div>
                        <Form.Select
                            value={year}
                            onChange={(e) => onYearChange(parseInt(e.target.value))}
                            className="w-auto border-0 shadow-none fw-bold text-primary"
                            style={{ borderRadius: '10px', cursor: 'pointer' }}
                        >
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </Form.Select>
                    </Card.Header>
                    <Card.Body className="px-2 pb-4">
                        {loading ? (
                            <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                        ) : (
                            <div style={{ width: '100%', height: 350 }}>
                                <ResponsiveContainer>
                                    <AreaChart data={fullData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#667eea" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#764ba2" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="colorTax" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#2af598" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#009efd" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                        <XAxis dataKey="monthName" axisLine={false} tickLine={false} tick={{ fill: '#6c757d', fontSize: 12 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6c757d', fontSize: 12 }} tickFormatter={(val) => `${getCurrencySymbol(currency)}${val}`} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                                            itemStyle={{ fontSize: '13px', fontWeight: 600 }}
                                            formatter={(value) => [formatCurrency(value, currency)]}
                                        />
                                        <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                                        <Area type="monotone" dataKey="totalNet" name="Net Sales" stroke="#667eea" fillOpacity={1} fill="url(#colorNet)" strokeWidth={3} />
                                        <Area type="monotone" dataKey="totalTax" name="Tax" stroke="#2af598" fillOpacity={1} fill="url(#colorTax)" strokeWidth={2} />
                                        <Area type="monotone" dataKey="totalDiscount" name="Discount" stroke="#ffc658" fill="#ffc658" fillOpacity={0.3} strokeWidth={2} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </Card.Body>
                </Card>
            </motion.div>
        );
    }
}

export default MonthlySalesGraph;

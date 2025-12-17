import React from 'react';
import { Breadcrumb } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './Breadcrumbs.css';

const Breadcrumbs = ({ items }) => {
    return (
        <Breadcrumb className="stylish-breadcrumb mb-3">
            {items.map((item, index) => (
                <Breadcrumb.Item
                    key={index}
                    linkAs={item.link ? Link : 'span'}
                    linkProps={item.link ? { to: item.link } : {}}
                    active={index === items.length - 1}
                >
                    {item.icon && <i className={`${item.icon} me-2`}></i>}
                    {item.label}
                </Breadcrumb.Item>
            ))}
        </Breadcrumb>
    );
};

export default Breadcrumbs;

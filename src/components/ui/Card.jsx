import React from 'react';

const Card = ({ children, className = '' }) => {
    return (
        <div className={`bg-white rounded-lg shadow-md border border-gray-200 ${className}`}>
            {children}
        </div>
    );
};

const CardHeader = ({ children, className = '' }) => {
    return (
        <div className={`px-6 py-4 border-b border-gray-200 ${className}`}>
            {children}
        </div>
    );
};

const CardContent = ({ children, className = '' }) => {
    return (
        <div className={`px-6 py-4 ${className}`}>
            {children}
        </div>
    );
};

const CardTitle = ({ children, className = '' }) => {
    return (
        <h3 className={`text-lg font-semibold text-gray-900 ${className}`}>
            {children}
        </h3>
    );
};

// Legacy support for the old title prop
const LegacyCard = ({ title, children, className = '' }) => {
    return (
        <div className={`location_magement_card h-full flex flex-col gap-4 ${className}`}>
            {title && <h3 className="text-[15.3px] font-medium text-[#333]">{title}</h3>}
            {children}
        </div>
    );
};

export { Card, CardHeader, CardContent, CardTitle };
export default LegacyCard;
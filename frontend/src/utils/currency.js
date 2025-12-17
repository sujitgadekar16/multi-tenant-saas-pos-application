// Currency symbols mapping
const CURRENCY_SYMBOLS = {
    'INR': '₹',
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'JPY': '¥',
    'AED': 'د.إ',
    'SAR': 'ر.س',
    'QAR': 'ر.ق',
    'KWD': 'د.ك',
    'OMR': 'ر.ع',
    'BHD': 'د.ب'
};

// Get currency symbol
export const getCurrencySymbol = (currencyCode) => {
    return CURRENCY_SYMBOLS[currencyCode] || currencyCode;
};

// Format amount with currency
export const formatCurrency = (amount, currencyCode = 'INR') => {
    if (amount === null || amount === undefined) {
        return `${getCurrencySymbol(currencyCode)}0.00`;
    }

    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(numAmount)) {
        return `${getCurrencySymbol(currencyCode)}0.00`;
    }

    return `${getCurrencySymbol(currencyCode)}${numAmount.toFixed(2)}`;
};

// Format amount with currency and locale
export const formatCurrencyWithLocale = (amount, currencyCode = 'INR', locale = 'en-IN') => {
    if (amount === null || amount === undefined) {
        return `${getCurrencySymbol(currencyCode)}0.00`;
    }

    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(numAmount)) {
        return `${getCurrencySymbol(currencyCode)}0.00`;
    }

    try {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: currencyCode,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(numAmount);
    } catch (e) {
        // Fallback if currency code is not supported
        return formatCurrency(numAmount, currencyCode);
    }
};

// Parse currency string to number
export const parseCurrency = (currencyString) => {
    if (!currencyString) return 0;

    // Remove currency symbols and spaces
    const cleanString = currencyString.replace(/[^\d.-]/g, '');
    const amount = parseFloat(cleanString);

    return isNaN(amount) ? 0 : amount;
};

export default {
    getCurrencySymbol,
    formatCurrency,
    formatCurrencyWithLocale,
    parseCurrency
};

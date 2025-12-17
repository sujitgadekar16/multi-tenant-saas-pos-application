import React, { createContext, useState, useEffect, useContext } from 'react';

export const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
    const [primaryColor, setPrimaryColor] = useState(() => {
        return localStorage.getItem('theme_primary_color') || '#4a90e2';
    });

    // Theme Mode: light or dark
    const [themeMode, setThemeMode] = useState(() => {
        return localStorage.getItem('theme_mode') || 'light';
    });

    useEffect(() => {
        localStorage.setItem('theme_primary_color', primaryColor);
        document.documentElement.style.setProperty('--primary-color', primaryColor);

        // Calculate hover variant (slightly darker)
        // Simple heuristic: reduce lightness
        // For simplicity, we can just rely on the primary color or use CSS color-mix() if supported or JS manipulation
        // We will use CSS variables in index.css to derive other shades or use strict simple override

    }, [primaryColor]);

    useEffect(() => {
        localStorage.setItem('theme_mode', themeMode);
        document.documentElement.setAttribute('data-bs-theme', themeMode); // Bootstrap 5.3+ dark mode support
        if (themeMode === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    }, [themeMode]);

    const changeColor = (color) => {
        setPrimaryColor(color);
    };

    const toggleTheme = () => {
        setThemeMode(prev => prev === 'light' ? 'dark' : 'light');
    };

    return (
        <ThemeContext.Provider value={{ primaryColor, changeColor, themeMode, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

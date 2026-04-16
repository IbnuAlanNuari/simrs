import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
    let user = null;
    try {
        const raw = localStorage.getItem('user');
        if (raw) user = JSON.parse(raw);
    } catch {
        localStorage.removeItem('user');
    }

    if (!user?.username) {
        // Jika tidak ada user di localStorage, redirect ke login
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;

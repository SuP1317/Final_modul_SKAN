import React from 'react';
import './AuthPage.css';

const AuthLayout = ({ children }) => {
    return (
        <div className="auth-layout">
            {children}
        </div>
    );
};

export default AuthLayout;
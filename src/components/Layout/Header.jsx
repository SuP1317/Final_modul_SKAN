import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import './Header.css';

const Header = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [limits, setLimits] = useState({
        usedCompanyCount: 0,
        companyLimit: 0,
        loading: true
    });

    // Загрузка лимитов
    useEffect(() => {
        const loadLimits = async () => {
            try {
                // Имитация загрузки
                setTimeout(() => {
                    setLimits({
                        usedCompanyCount: 34,
                        companyLimit: 100,
                        loading: false
                    });
                }, 500);
            } catch (error) {
                console.error('Ошибка загрузки лимитов:', error);
                setLimits(prev => ({ ...prev, loading: false }));
            }
        };

        if (isAuthenticated) {
            loadLimits();
        }
    }, [isAuthenticated]);

    // Получение инициалов для аватара
    const getUserInitials = () => {
        if (user?.login) {
            return user.login.substring(0, 2).toUpperCase();
        }
        return 'А';
    };

    // Обработчик выхода
    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="header">
            <div className="container header-container">
                {/* Логотип */}
                <div className="logo">
                    <img src="/images/logo-header.png" alt="СКАН" className="logo-img" />
                </div>

                {/* Навигация */}
                <nav className="nav-menu">
                    <a href="/" className="nav-link">Главная</a>
                    <a href="/tariffs" className="nav-link">Тарифы</a>
                    <a href="/faq" className="nav-link">FAQ</a>
                </nav>

                {/* Правая часть */}
                {isAuthenticated ? (
                    <div className="auth-header">
                        {/* Лимиты */}
                        <div className="user-limits">
                            {limits.loading ? (
                                <div className="limits-loader">Загрузка...</div>
                            ) : (
                                <div className="limits-content">
                                    <div className="limits-row">
                                        <span>Использовано компаний:</span>
                                        <span>{limits.usedCompanyCount}</span>
                                    </div>
                                    <div className="limits-row">
                                        <span>Лимит:</span>
                                        <span>{limits.companyLimit}</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Профиль */}
                        <div className="user-profile">
                            <span className="user-name">{user?.login || 'Пользователь'}</span>
                            <div className="avatar">{getUserInitials()}</div>
                            <button onClick={handleLogout} className="logout-btn">Выйти</button>
                        </div>
                    </div>
                ) : (
                    <div className="unauth-header">
                        <a href="/auth?form=register" className="register-link">Зарегистрироваться</a>
                        <span className="separator">|</span>
                        <button onClick={() => navigate('/auth?form=login')} className="login-btn">
                            Войти
                        </button>
                    </div>
                )}

                {/* Мобильное меню */}
                <button 
                    className={`mobile-menu-btn ${isMobileMenuOpen ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>

            {/* Мобильное меню */}
            {isMobileMenuOpen && (
                <div className="mobile-menu">
                    {/* ... содержимое мобильного меню ... */}
                </div>
            )}
        </header>
    );
};

export default Header;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext'; // ← ТОЛЬКО ЭТУ СТРОКУ ИЗМЕНИТЬ!
import './SearchPage.css';

const SearchHeader = () => {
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

    // ✅ ПОЛУЧЕНИЕ ИМЕНИ ПОЛЬЗОВАТЕЛЯ
    const getUserName = () => {
        if (user?.name) {
            return user.name;
        }
        if (user?.login) {
            return user.login;
        }
        return 'Пользователь';
    };

    // Получение инициалов для аватара
    const getUserInitials = () => {
        const name = getUserName();
        if (name && name !== 'Пользователь') {
            return name.substring(0, 2).toUpperCase();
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
                                    <div className="limits-data">
                                        <div className="limits-row">
                                            <span className="count-label">Использовано компаний</span>
                                            <span className="count-value">{limits.usedCompanyCount}</span>
                                        </div>
                                        <div className="limits-row">
                                            <span className="limits-label">Лимит по компаниям</span>
                                            <span className="limits-value">{limits.companyLimit}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* ✅ ПРОФИЛЬ С ИМЕНЕМ ПОЛЬЗОВАТЕЛЯ */}
                        <div className="user-profile">
                            <div className="profile-info">
                                <div className="name-logout-container">
                                    <div className="name-logout">
                                        <span className="user-name">{getUserName()}</span>
                                        <button onClick={handleLogout} className="logout-btn">
                                            Выйти
                                        </button>
                                    </div>
                                </div>
                                <div className="avatar">
                                    {getUserInitials()}
                                </div>
                            </div>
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

                {/* Кнопка мобильного меню */}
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
                    <nav className="mobile-nav">
                        <a href="/" className="mobile-nav-link">Главная</a>
                        <a href="/tariffs" className="mobile-nav-link">Тарифы</a>
                        <a href="/faq" className="mobile-nav-link">FAQ</a>
                    </nav>
                    
                    {isAuthenticated ? (
                        <div className="mobile-profile">
                            <div className="mobile-profile-info">
                                <div className="mobile-name-logout-container">
                                    <div className="mobile-avatar">
                                        {getUserInitials()}
                                    </div>
                                    <div className="mobile-name-logout">
                                        <span className="mobile-username">{getUserName()}</span>
                                        <button onClick={handleLogout} className="mobile-logout-btn">
                                            Выйти
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="mobile-limits">
                                <div className="mobile-limits-content">
                                    {limits.loading ? (
                                        <div className="mobile-limits-loader">Загрузка...</div>
                                    ) : (
                                        <div className="mobile-limits-data">
                                            <div className="mobile-limits-row">
                                                <span>Использовано компаний</span>
                                                <span>{limits.usedCompanyCount}</span>
                                            </div>
                                            <div className="mobile-limits-row">
                                                <span>Лимит по компаниям</span>
                                                <span>{limits.companyLimit}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="mobile-auth">
                            <button onClick={() => navigate('/auth?form=login')} className="mobile-login-btn">
                                Войти
                            </button>
                            <button onClick={() => navigate('/auth?form=register')} className="mobile-register-btn">
                                Зарегистрироваться
                            </button>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
};

export default SearchHeader;
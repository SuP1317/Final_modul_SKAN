import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import HeroSection from './HeroSection';
import FeaturesSection from './FeaturesSection';
import TariffsSection from './TariffsSection';
import Footer from './Footer';
import './HomePage.css';

const HomePage = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();
    const [currentTariff, setCurrentTariff] = useState('Beginner');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Загрузка текущего тарифа из localStorage
    useEffect(() => {
        const loadUserTariff = () => {
            try {
                const userDataStr = localStorage.getItem('userData');
                if (userDataStr) {
                    const userData = JSON.parse(userDataStr);
                    if (userData.tariff) {
                        setCurrentTariff(userData.tariff);
                    }
                }
            } catch (error) {
                console.error('Ошибка загрузки тарифа:', error);
            }
        };

        loadUserTariff();
    }, []);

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

    // Обработчик для кнопки "Запросить данные"
    const handleRequestData = useCallback(() => {
        if (isAuthenticated) {
            navigate('/search');
        } else {
            const confirmLogin = window.confirm(
                'Для запроса данных необходимо авторизоваться. Перейти на страницу входа?'
            );
            if (confirmLogin) {
                navigate('/auth?form=login');
            }
        }
    }, [isAuthenticated, navigate]);

    // Изменение тарифа
    const handleTariffChange = useCallback((tariffName) => {
        try {
            setCurrentTariff(tariffName);
            
            let userData = { tariff: tariffName };
            const existingData = localStorage.getItem('userData');
            if (existingData) {
                userData = { ...JSON.parse(existingData), tariff: tariffName };
            }
            localStorage.setItem('userData', JSON.stringify(userData));
            
            return true;
        } catch (error) {
            console.error('Ошибка при смене тарифа:', error);
            return false;
        }
    }, []);

    return (
        <div className="home-page">
            {/* ХЕДЕР С УСЛОВНЫМ РЕНДЕРИНГОМ */}
            <header className="header">
                <div className="container header-container">
                    <div className="logo">
                        <img src="/images/logo-header.png" alt="СКАН" className="logo-img" />
                    </div>

                    <nav className="nav-menu">
                        <a href="/" className="nav-link active">Главная</a>
                        <a href="/tariffs" className="nav-link">Тарифы</a>
                        <a href="/faq" className="nav-link">FAQ</a>
                    </nav>

                    {isAuthenticated ? (
                        <div className="auth-header">
                            <div className="user-limits">
                                <div className="limits-content">
                                    <div className="limits-data">
                                        <div className="limits-row">
                                            <span className="count-label">Использовано компаний</span>
                                            <span className="count-value">34</span>
                                        </div>
                                        <div className="limits-row">
                                            <span className="limits-label">Лимит по компаниям</span>
                                            <span className="limits-value">100</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="user-profile">
                                <div className="profile-info">
                                    <div className="name-logout-container">
                                        <div className="name-logout">
                                            <span className="user-name">{user?.login || 'Пользователь'}</span>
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

                    <button 
                        className={`mobile-menu-btn ${isMobileMenuOpen ? 'active' : ''}`}
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>

                {isMobileMenuOpen && (
                    <div className="mobile-menu">
                        <nav className="mobile-nav">
                            <a href="/" className="mobile-nav-link active">Главная</a>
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
                                            <span className="mobile-username">{user?.login || 'Пользователь'}</span>
                                            <button onClick={handleLogout} className="mobile-logout-btn">
                                                Выйти
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div className="mobile-limits">
                                    <div className="mobile-limits-content">
                                        <div className="mobile-limits-data">
                                            <div className="mobile-limits-row">
                                                <span>Использовано компаний</span>
                                                <span>34</span>
                                            </div>
                                            <div className="mobile-limits-row">
                                                <span>Лимит по компаниям</span>
                                                <span>100</span>
                                            </div>
                                        </div>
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
            
            <HeroSection 
                isAuthenticated={isAuthenticated}
                onRequestData={handleRequestData}
            />
            
            <FeaturesSection />
            
            <TariffsSection 
                currentTariff={currentTariff}
                onTariffChange={handleTariffChange}
                isAuthenticated={isAuthenticated}
            />
            
            <Footer />
        </div>
    );
};

export default HomePage;
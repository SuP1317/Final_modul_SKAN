import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './AuthPage.css';

const AuthHeader = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <header className="header">
            <div className="container header-container">
                <div className="logo">
                    <Link to="/" className="logo">
                        <div className="logo-icon">
                            <img 
                                src="/images/logo-header.png" 
                                alt="Лого СКАН" 
                                className="logo-img" 
                            />
                        </div>
                    </Link>
                </div>
                
                <nav className="nav">
                    <ul className="nav-list">
                        <div className="nav-center">
                            <li className="nav-item">
                                <Link to="/" className="nav-link">
                                    Главная
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link to="/#tariffs" className="nav-link">
                                    Тарифы
                                </Link>
                            </li>
                            <li className="nav-item">
                                <a href="#faq" className="nav-link">
                                    FAQ
                                </a>
                            </li>
                        </div>
                        
                        <div className="nav-right">
                            <li className="nav-item">
                                <Link 
                                    to="/login?form=register" 
                                    className="nav-link nav-link--secondary"
                                >
                                    Зарегистрироваться
                                </Link>
                            </li>
                            <li className="nav-item nav-item--separator"></li>
                            <li className="nav-item">
                                <Link 
                                    to="/login?form=login" 
                                    className="nav-link nav-link--primary"
                                >
                                    Войти
                                </Link>
                            </li>
                        </div>
                    </ul>
                    
                    <button 
                        className="mobile-menu-btn" 
                        id="mobileMenuBtn"
                        onClick={() => setMobileMenuOpen(true)}
                        aria-label="Открыть меню"
                    >
                        <i className="fas fa-bars"></i>
                    </button>
                </nav>
                
                {mobileMenuOpen && (
                    <div className="mobile-menu" id="mobileMenu">
                        <div className="mobile-menu-header">
                            <div className="logo">
                                <div className="logo-icon">
                                    <i className="fas fa-search"></i>
                                </div>
                                <span className="logo-text">СКАН</span>
                            </div>
                            <button 
                                className="mobile-menu-close" 
                                id="mobileMenuClose"
                                onClick={() => setMobileMenuOpen(false)}
                                aria-label="Закрыть меню"
                            >
                                &times;
                            </button>
                        </div>
                        <ul className="mobile-menu-list">
                            <li>
                                <Link 
                                    to="/" 
                                    className="mobile-menu-link"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Главная
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/#tariffs" 
                                    className="mobile-menu-link"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Тарифы
                                </Link>
                            </li>
                            <li>
                                <a 
                                    href="#faq" 
                                    className="mobile-menu-link"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    FAQ
                                </a>
                            </li>
                            <li>
                                <Link 
                                    to="/login?form=register" 
                                    className="mobile-menu-link mobile-menu-link--secondary"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Зарегистрироваться
                                </Link>
                            </li>
                            <li>
                                <Link 
                                    to="/login?form=login" 
                                    className="mobile-menu-link mobile-menu-link--primary"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Войти
                                </Link>
                            </li>
                        </ul>
                    </div>
                )}
            </div>
        </header>
    );
};

export default AuthHeader;
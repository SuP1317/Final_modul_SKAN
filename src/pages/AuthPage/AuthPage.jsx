import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from './AuthLayout';
import AuthHeader from './AuthHeader';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import AuthFooter from './AuthFooter';
import './AuthPage.css';

const AuthPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated, login } = useAuth(); // Убрали logout, он не нужен
    
    const [activeTab, setActiveTab] = useState('login');
    const [loginError, setLoginError] = useState('');
    const [registerError, setRegisterError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Определяем активную вкладку из URL параметров
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const form = params.get('form');
        if (form === 'login' || form === 'register') {
            setActiveTab(form);
        }
    }, [location]);

    // Редирект если уже авторизован
    useEffect(() => {
        if (isAuthenticated) {
            const returnUrl = location.state?.from?.pathname || '/search';
            navigate(returnUrl, { replace: true });
        }
    }, [isAuthenticated, navigate, location]);

    const handleLogin = async (formData) => {
        setIsLoading(true);
        setLoginError('');

        const result = await login(formData);
        
        if (result.success) {
            // Успешный вход - редирект произойдет в useEffect выше
            console.log('Успешный вход!');
        } else {
            setLoginError(result.error || 'Ошибка авторизации');
        }
        
        setIsLoading(false);
    };

    const handleRegister = async (formData) => {
        setIsLoading(true);
        setRegisterError('');

        try {
            // Имитация регистрации
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // После успешной регистрации переключаемся на вход
            setActiveTab('login');
            alert('Регистрация успешна! Теперь вы можете войти в систему.');
        } catch (error) {
            setRegisterError('Ошибка регистрации');
        } finally {
            setIsLoading(false);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setLoginError('');
        setRegisterError('');
        
        // Обновляем URL без перезагрузки страницы
        navigate(`?form=${tab}`, { replace: true });
    };

    return (
        <div className="auth-page">
            <AuthHeader />
            
            <main className="auth-main">
                <div className="container">
                    <AuthLayout>
                        {/* Левая колонка */}
                        <div className="auth-left">
                            <div className="auth-left-content">
                                <h1 className="auth-title">
                                    Для оформления подписки на тариф, необходимо авторизоваться.
                                </h1>
                                <div className="auth-image">
                                    <img 
                                        src="/images/authorizCharacters.png" 
                                        alt="Авторизация СКАН" 
                                        className="auth-img" 
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Правая колонка с формами */}
                        <div className="auth-right">
                            <div className="form-lock-icon">
                                <img 
                                    src="/images/lock-icon.png" 
                                    alt="Замок" 
                                    className="lock-icon" 
                                />
                            </div>
                            
                            {/* Вкладки */}
                            <div className="auth-tabs">
                                <button 
                                    className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
                                    onClick={() => handleTabChange('login')}
                                >
                                    Войти
                                </button>
                                <button 
                                    className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
                                    onClick={() => handleTabChange('register')}
                                >
                                    Зарегистрироваться
                                </button>
                            </div>
                            
                            {/* Формы */}
                           <div className="auth-forms-container">
                               {activeTab === 'login' ? (
                                  <LoginForm 
                                      onSubmit={handleLogin}
                                      error={loginError}
                                      isLoading={isLoading}
                                  />
                            ) : (
                                  <div className="auth-form-container register-form">
                                         <RegisterForm 
                                             onSubmit={handleRegister}
                                             error={registerError}
                                             isLoading={isLoading}
                                         />
                                  </div> 
                                )}
                            </div>
                        </div>
                    </AuthLayout>
                </div>
            </main>
            
            <AuthFooter />
        </div>
    );
};

export default AuthPage;
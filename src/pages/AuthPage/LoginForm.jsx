import React, { useState, useEffect } from 'react';
import './AuthPage.css';

const LoginForm = ({ onSubmit, error, isLoading }) => {
    const [formData, setFormData] = useState({
        login: '',
        password: ''
    });
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    // Валидация полей
    const validateField = (name, value) => {
        switch (name) {
            case 'login':
                if (!value.trim()) {
                    return 'Введите логин или номер телефона';
                }
                return '';
            case 'password':
                if (!value.trim()) {
                    return 'Введите пароль';
                }
                return '';
            default:
                return '';
        }
    };

    // Валидация всей формы
    const validateForm = () => {
        const newErrors = {};
        
        Object.keys(formData).forEach(key => {
            const error = validateField(key, formData[key]);
            if (error) newErrors[key] = error;
        });
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Проверка, заполнены ли все поля
    const isFormValid = () => {
        return formData.login.trim() !== '' && formData.password.trim() !== '';
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Валидация при вводе
        const fieldError = validateField(name, value);
        setErrors(prev => ({
            ...prev,
            [name]: fieldError
        }));
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched(prev => ({
            ...prev,
            [name]: true
        }));
        
        // Валидация при потере фокуса
        const fieldError = validateField(name, formData[name]);
        setErrors(prev => ({
            ...prev,
            [name]: fieldError
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Отмечаем все поля как "тронутые"
        const allTouched = {};
        Object.keys(formData).forEach(key => {
            allTouched[key] = true;
        });
        setTouched(allTouched);
        
        // Валидируем форму
        if (validateForm()) {
            if (onSubmit && typeof onSubmit === 'function') {
                onSubmit(formData);
            }
        }
    };

    const fillTestData = () => {
        setFormData({
            login: 'sf_student1',
            password: '4i2385j'
        });
        // Очищаем ошибки
        setErrors({});
    };

    return (
        <div className="auth-form-container active">
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {/* Общая ошибка авторизации */}
                {error && (
                    <div className="auth-error">
                        <i className="fas fa-exclamation-circle"></i>
                        {error}
                    </div>
                )}
                
                <div className="form-group">
                    <label htmlFor="login" className="form-label">
                        Логин или номер телефона:
                    </label>
                    <input
                        type="text"
                        id="login"
                        name="login"
                        value={formData.login}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Введите логин или номер телефона"
                        className={`form-input ${(touched.login && errors.login) || error?.includes('логин') ? 'error' : ''}`}
                        disabled={isLoading}
                    />
                    {touched.login && errors.login && (
                        <span className="field-error">{errors.login}</span>
                    )}
                </div>
                
                <div className="form-group">
                    <label htmlFor="password" className="form-label">
                        Пароль:
                    </label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Введите пароль"
                        className={`form-input ${(touched.password && errors.password) || error?.includes('пароль') ? 'error' : ''}`}
                        disabled={isLoading}
                    />
                    {touched.password && errors.password && (
                        <span className="field-error">{errors.password}</span>
                    )}
                </div>
                
                <button
                    type="submit"
                    className="btn btn-auth"
                    disabled={isLoading || !isFormValid()} // Кнопка неактивна, пока не заполнены все поля
                >
                    {isLoading ? 'Вход...' : 'Войти'}
                </button>
                
                <div className="form-links">
                    <a href="#forgot" className="form-link">
                        Восстановить пароль
                    </a>
                </div>
                
                {/* Социальные кнопки */}
                <div className="social-auth">
                    <p className="social-title">Войти через:</p>
                    <div className="social-buttons">
                        <button type="button" className="social-btn social-google" disabled={isLoading}>
                            <img 
                                src="/images/google-icon.png" 
                                alt="Google" 
                                className="social-icon" 
                            />
                        </button>
                        <button type="button" className="social-btn social-facebook" disabled={isLoading}>
                            <img 
                                src="/images/facebook-icon.png" 
                                alt="Facebook" 
                                className="social-icon" 
                            />
                        </button>
                        <button type="button" className="social-btn social-yandex" disabled={isLoading}>
                            <img 
                                src="/images/yandex-icon.png" 
                                alt="Яндекс" 
                                className="social-icon" 
                            />
                        </button>
                    </div>
                </div>
                
                {/* Тестовые данные */}
                <div className="test-credentials">
                    <button 
                        type="button" 
                        className="test-btn"
                        onClick={fillTestData}
                        disabled={isLoading}
                    >
                        Заполнить тестовые данные
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LoginForm;
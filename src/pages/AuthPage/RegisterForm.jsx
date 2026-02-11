import React, { useState } from 'react';
import './AuthPage.css';

const RegisterForm = ({ onSubmit, error, isLoading }) => {
    const [formData, setFormData] = useState({
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({});
    const [termsAccepted, setTermsAccepted] = useState(false);

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.email.trim()) {
            newErrors.email = 'Введите email';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Введите корректный email';
        }
        
        if (!formData.phone.trim()) {
            newErrors.phone = 'Введите номер телефона';
        }
        
        if (!formData.password.trim()) {
            newErrors.password = 'Введите пароль';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Пароль должен быть не менее 6 символов';
        }
        
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Пароли не совпадают';
        }
        
        if (!termsAccepted) {
            newErrors.terms = 'Необходимо принять условия';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        // Форматирование телефона
        if (name === 'phone') {
            const phone = value.replace(/\D/g, '');
            let formatted = '+7';
            
            if (phone.length > 1) {
                formatted += ` (${phone.substring(1, 4)}`;
            }
            if (phone.length > 4) {
                formatted += `) ${phone.substring(4, 7)}`;
            }
            if (phone.length > 7) {
                formatted += `-${phone.substring(7, 9)}`;
            }
            if (phone.length > 9) {
                formatted += `-${phone.substring(9, 11)}`;
            }
            
            setFormData(prev => ({
                ...prev,
                [name]: formatted
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
        
        // Очищаем ошибку при вводе
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleTermsChange = (e) => {
        setTermsAccepted(e.target.checked);
        if (errors.terms) {
            setErrors(prev => ({
                ...prev,
                terms: ''
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (validateForm()) {
            onSubmit(formData);
        }
    };

    return (
        <div className="auth-form-container">
            <form className="auth-form" onSubmit={handleSubmit}>
                {error && (
                    <div className="auth-error">
                        <i className="fas fa-exclamation-circle"></i>
                        {error}
                    </div>
                )}
                
                <div className="form-group">
                    <label htmlFor="email" className="form-label">
                        Электронная почта:
                    </label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Введите email"
                        className={`form-input ${errors.email ? 'error' : ''}`}
                        disabled={isLoading}
                    />
                    {errors.email && (
                        <span className="field-error">{errors.email}</span>
                    )}
                </div>
                
                <div className="form-group">
                    <label htmlFor="phone" className="form-label">
                        Номер телефона:
                    </label>
                    <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+7 (___) ___-__-__"
                        className={`form-input ${errors.phone ? 'error' : ''}`}
                        disabled={isLoading}
                    />
                    {errors.phone && (
                        <span className="field-error">{errors.phone}</span>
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
                        placeholder="Придумайте пароль"
                        className={`form-input ${errors.password ? 'error' : ''}`}
                        disabled={isLoading}
                    />
                    {errors.password && (
                        <span className="field-error">{errors.password}</span>
                    )}
                </div>
                
                <div className="form-group">
                    <label htmlFor="confirmPassword" className="form-label">
                        Подтвердите пароль:
                    </label>
                    <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Повторите пароль"
                        className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                        disabled={isLoading}
                    />
                    {errors.confirmPassword && (
                        <span className="field-error">{errors.confirmPassword}</span>
                    )}
                </div>
                
                <div className="form-options">
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            className="checkbox-input"
                            checked={termsAccepted}
                            onChange={handleTermsChange}
                            disabled={isLoading}
                        />
                        <span className="checkbox-custom"></span>
                        <span className="checkbox-text">
                            Я принимаю <a href="#terms" className="terms-link">
                                условия пользовательского соглашения
                            </a>
                        </span>
                    </label>
                    {errors.terms && (
                        <span className="field-error">{errors.terms}</span>
                    )}
                </div>
                
                <button
                    type="submit"
                    className="btn btn-auth btn-register"
                    disabled={isLoading}
                >
                    {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
                </button>
            </form>
        </div>
    );
};

export default RegisterForm;
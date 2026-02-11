import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import CheckboxSection from './CheckboxSection';
import './SearchPage.css';

const SearchForm = ({ onSubmit, isLoading }) => {
    const { state: { searchParams } } = useApp();
    
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [formData, setFormData] = useState(searchParams);

    // Синхронизация с глобальным состоянием
    useEffect(() => {
        setFormData(searchParams);
    }, [searchParams]);

    // Валидация ИНН
    const validateINN = (inn) => {
        if (!inn || !inn.trim()) return 'ИНН обязателен для заполнения';
        
        const cleanInn = inn.replace(/\s/g, '');
        if (!/^\d+$/.test(cleanInn)) return 'ИНН должен содержать только цифры';
        
        if (cleanInn.length !== 10 && cleanInn.length !== 12) {
            return 'ИНН должен содержать 10 или 12 цифр';
        }
        
        // Валидация контрольной суммы для 10-значного ИНН
        if (cleanInn.length === 10) {
            const coefficients = [2, 4, 10, 3, 5, 9, 4, 6, 8];
            let sum = 0;
            for (let i = 0; i < 9; i++) {
                sum += parseInt(cleanInn[i]) * coefficients[i];
            }
            const checkSum = sum % 11 % 10;
            if (parseInt(cleanInn[9]) !== checkSum) {
                return 'Недействительный ИНН';
            }
        }
        
        // Валидация контрольной суммы для 12-значного ИНН
        if (cleanInn.length === 12) {
            const coefficients1 = [7, 2, 4, 10, 3, 5, 9, 4, 6, 8];
            const coefficients2 = [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8];
            
            let sum1 = 0;
            for (let i = 0; i < 10; i++) {
                sum1 += parseInt(cleanInn[i]) * coefficients1[i];
            }
            const checkSum1 = sum1 % 11 % 10;
            
            let sum2 = 0;
            for (let i = 0; i < 11; i++) {
                sum2 += parseInt(cleanInn[i]) * coefficients2[i];
            }
            const checkSum2 = sum2 % 11 % 10;
            
            if (parseInt(cleanInn[10]) !== checkSum1 || parseInt(cleanInn[11]) !== checkSum2) {
                return 'Недействительный ИНН';
            }
        }
        
        return '';
    };

    // Валидация полей
    const validateField = (name, value) => {
        switch (name) {
            case 'inn':
                return validateINN(value);
            
            case 'documentCount':
                if (!value || !value.toString().trim()) return 'Количество документов обязательно';
                if (!/^\d+$/.test(value.toString().trim())) return 'Введите целое число';
                const num = parseInt(value);
                if (num < 1) return 'Минимум 1 документ';
                if (num > 1000) return 'Максимум 1000 документов';
                return '';
            
            case 'startDate':
            case 'endDate':
                if (!value) return 'Выберите дату';
                return '';
            
            default:
                return '';
        }
    };

    // Валидация дат
    const validateDates = (startDate, endDate) => {
        const errors = {};
        
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (start > today) {
                errors.startDate = 'Дата не может быть в будущем';
            }
            
            if (end > today) {
                errors.endDate = 'Дата не может быть в будущем';
            }
            
            if (end < start) {
                errors.endDate = 'Дата окончания не может быть раньше даты начала';
            }
            
            // Проверка на слишком большой диапазон (3 года)
            const diffTime = Math.abs(end - start);
            const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365);
            if (diffYears > 3) {
                errors.range = 'Диапазон поиска не может превышать 3 года';
            }
        }
        
        return errors;
    };

    // Мгновенная валидация при изменении
    const validateFieldOnChange = (name, value) => {
        const error = validateField(name, value);
        
        // Обновляем ошибки
        setErrors(prev => {
            const newErrors = { ...prev };
            if (error) {
                newErrors[name] = error;
            } else {
                delete newErrors[name];
            }
            return newErrors;
        });
        
        // Если поле уже было тронуто, оставляем его тронутым
        if (!touched[name]) {
            setTouched(prev => ({ ...prev, [name]: true }));
        }
    };

    // Обработчик изменения полей
    const handleChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        
        // Мгновенная валидация при каждом изменении
        validateFieldOnChange(name, value);
        
        // Дополнительная валидация дат при изменении обоих полей
        if (name === 'startDate' || name === 'endDate') {
            setTimeout(() => {
                const dateErrors = validateDates(
                    name === 'startDate' ? value : formData.startDate,
                    name === 'endDate' ? value : formData.endDate
                );
                
                setErrors(prev => {
                    const newErrors = { ...prev };
                    
                    if (dateErrors.startDate) {
                        newErrors.startDate = dateErrors.startDate;
                    }
                    if (dateErrors.endDate) {
                        newErrors.endDate = dateErrors.endDate;
                    }
                    if (dateErrors.range) {
                        newErrors.range = dateErrors.range;
                    }
                    
                    return newErrors;
                });
            }, 0);
        }
    };

    // Обработчик потери фокуса
    const handleBlur = (name) => {
        setTouched(prev => ({ ...prev, [name]: true }));
        
        // Дополнительная валидация при потере фокуса
        const error = validateField(name, formData[name]);
        setErrors(prev => {
            const newErrors = { ...prev };
            if (error) {
                newErrors[name] = error;
            }
            return newErrors;
        });
    };

    // Обработчик изменения опций
    const handleOptionChange = (optionName, value) => {
        const newOptions = { ...formData.options, [optionName]: value };
        setFormData(prev => ({ ...prev, options: newOptions }));
    };

    // Валидация всей формы перед отправкой
    const validateFormBeforeSubmit = () => {
        const newErrors = {};
        
        // Валидация обязательных полей
        ['inn', 'documentCount', 'startDate', 'endDate'].forEach(field => {
            const error = validateField(field, formData[field]);
            if (error) newErrors[field] = error;
        });
        
        // Валидация дат
        const dateErrors = validateDates(formData.startDate, formData.endDate);
        Object.assign(newErrors, dateErrors);
        
        setErrors(newErrors);
        
        // Отмечаем все поля как тронутые
        const allTouched = {
            inn: true,
            documentCount: true,
            startDate: true,
            endDate: true
        };
        setTouched(allTouched);
        
        return Object.keys(newErrors).length === 0;
    };

    // Проверка, валидна ли форма
    const isFormValid = () => {
        // Проверяем, что все обязательные поля заполнены
        const requiredFields = ['inn', 'documentCount', 'startDate', 'endDate'];
        const allFieldsFilled = requiredFields.every(field => 
            formData[field] && formData[field].toString().trim() !== ''
        );
        
        if (!allFieldsFilled) return false;
        
        // Проверяем, что нет ошибок
        for (const field of requiredFields) {
            const error = validateField(field, formData[field]);
            if (error) return false;
        }
        
        // Проверяем даты
        const dateErrors = validateDates(formData.startDate, formData.endDate);
        if (Object.keys(dateErrors).length > 0) return false;
        
        return true;
    };

    // Обработчик отправки формы
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateFormBeforeSubmit()) {
            // Прокрутка к первой ошибке
            const firstErrorField = Object.keys(errors)[0];
            if (firstErrorField) {
                const errorElement = document.querySelector(`[name="${firstErrorField}"]`);
                if (errorElement) {
                    errorElement.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'center' 
                    });
                    errorElement.focus();
                }
            }
            return;
        }
        
        await onSubmit(formData);
    };

    // Обработчик сброса
    const handleReset = () => {
        setFormData({
            inn: '',
            tonality: 'any',
            documentCount: '',
            startDate: '',
            endDate: '',
            options: {
                fullness: false,
                businessContext: false,
                mainRole: false,
                riskFactors: false,
                technicalNews: false,
                announcements: false,
                summaries: false
            }
        });
        setErrors({});
        setTouched({});
    };

    // Установка максимальной даты (сегодня)
    const getTodayDate = () => {
        return new Date().toISOString().split('T')[0];
    };

    // Установка минимальной даты (3 года назад)
    const getMinDate = () => {
        const date = new Date();
        date.setFullYear(date.getFullYear() - 3);
        return date.toISOString().split('T')[0];
    };

    return (
        <form className="search-form" onSubmit={handleSubmit} onReset={handleReset} noValidate>
            <div className="two-column-layout">
                {/* Левая колонка - инпуты */}
                <div className="left-column">
                    <div className="section">
                        <div className="input-field">
                            <label className="input-label">
                                ИНН компании<span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                name="inn"
                                className={`inn-input ${errors.inn && touched.inn ? 'input-error' : ''} ${!errors.inn && formData.inn && touched.inn ? 'input-success' : ''}`}
                                placeholder="Введите ИНН (10 или 12 цифр)"
                                value={formData.inn}
                                onChange={(e) => handleChange('inn', e.target.value)}
                                onBlur={() => handleBlur('inn')}
                                disabled={isLoading}
                                maxLength={12}
                            />
                            {errors.inn && touched.inn && (
                                <div className="error-message">{errors.inn}</div>
                            )}
                            {!errors.inn && formData.inn && touched.inn && (
                                <div className="success-message">✓ Корректный ИНН</div>
                            )}
                        </div>
                    </div>
                    
                    <div className="section">
                        <div className="tonality-block">
                            <label className="tonality-label">Тональность</label>
                            <select
                                name="tonality"
                                className="tonality-select"
                                value={formData.tonality}
                                onChange={(e) => handleChange('tonality', e.target.value)}
                                disabled={isLoading}
                            >
                                <option value="any">Любая</option>
                                <option value="positive">Позитивная</option>
                                <option value="negative">Негативная</option>
                            </select>
                        </div>
                        
                        <div className="input-field">
                            <label className="input-label">
                                Количество документов в выдаче<span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                name="documentCount"
                                className={`inn-input ${errors.documentCount && touched.documentCount ? 'input-error' : ''} ${!errors.documentCount && formData.documentCount && touched.documentCount ? 'input-success' : ''}`}
                                placeholder="От 1 до 1000"
                                value={formData.documentCount}
                                onChange={(e) => handleChange('documentCount', e.target.value)}
                                onBlur={() => handleBlur('documentCount')}
                                disabled={isLoading}
                                maxLength={4}
                            />
                            {errors.documentCount && touched.documentCount && (
                                <div className="error-message">{errors.documentCount}</div>
                            )}
                        </div>
                        
                        <div className="input-field">
                            <label className="input-label">
                                Диапазон поиска<span className="required">*</span>
                            </label>
                            <div className="range-options">
                                <div className="range-item">
                                    <label className="range-label">Дата начала</label>
                                    <input
                                        type="date"
                                        name="startDate"
                                        className={`range-input ${errors.startDate && touched.startDate ? 'input-error' : ''} ${!errors.startDate && formData.startDate && touched.startDate ? 'input-success' : ''}`}
                                        value={formData.startDate}
                                        onChange={(e) => handleChange('startDate', e.target.value)}
                                        onBlur={() => handleBlur('startDate')}
                                        max={getTodayDate()}
                                        min={getMinDate()}
                                        disabled={isLoading}
                                    />
                                    {errors.startDate && touched.startDate && (
                                        <div className="error-message">{errors.startDate}</div>
                                    )}
                                </div>
                                <div className="range-item">
                                    <label className="range-label">Дата конца</label>
                                    <input
                                        type="date"
                                        name="endDate"
                                        className={`range-input ${errors.endDate && touched.endDate ? 'input-error' : ''} ${!errors.endDate && formData.endDate && touched.endDate ? 'input-success' : ''}`}
                                        value={formData.endDate}
                                        onChange={(e) => handleChange('endDate', e.target.value)}
                                        onBlur={() => handleBlur('endDate')}
                                        max={getTodayDate()}
                                        min={formData.startDate || getMinDate()}
                                        disabled={isLoading}
                                    />
                                    {errors.endDate && touched.endDate && (
                                        <div className="error-message">{errors.endDate}</div>
                                    )}
                                </div>
                            </div>
                            {errors.range && (
                                <div className="error-message dates-error">
                                    <i className="fas fa-exclamation-circle" style={{ marginRight: '8px' }}></i>
                                    {errors.range}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                
                {/* Правая колонка - чекбоксы */}
                <div className="right-column">
                    <CheckboxSection 
                        options={formData.options}
                        onChange={handleOptionChange}
                        isLoading={isLoading}
                    />
                </div>
            </div>
            
            {/* Кнопки формы */}
            <div className="form-actions">
                <button
                    type="submit"
                    className="search-button"
                    disabled={isLoading || !isFormValid()}
                >
                    {isLoading ? (
                        <>
                            <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                            Поиск...
                        </>
                    ) : 'Поиск'}
                </button>
                <button
                    type="reset"
                    className="reset-button"
                    disabled={isLoading}
                >
                    Сбросить параметры
                </button>
                <p className="required-note">* Обязательные поля</p>
            </div>
        </form>
    );
};

export default SearchForm;
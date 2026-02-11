import React from 'react';
import './SearchPage.css';

const checkboxOptions = [
    { id: 'fullness', label: 'Признак максимальной полноты' },
    { id: 'businessContext', label: 'Упоминания в бизнес-контексте' }, // исправлено с business-context
    { id: 'mainRole', label: 'Главная роль в публикации' }, // исправлено с main-role
    { id: 'riskFactors', label: 'Публикации только с риск-факторами' }, // исправлено с risk-factors
    { id: 'technicalNews', label: 'Включать технические новости рынков' }, // исправлено с technical-news
    { id: 'announcements', label: 'Включать анонсы и календари' },
    { id: 'summaries', label: 'Включать сводки новостей' }
];

const CheckboxSection = ({ options, onChange, isLoading }) => {
    const handleCheckboxChange = (id, checked) => {
        onChange(id, checked);
    };

    return (
        <div className="checkbox-section">
            <h3 className="checkbox-title">Дополнительные параметры</h3>
            <div className="checkbox-group">
                {checkboxOptions.map((option) => (
                    <div key={option.id} className="checkbox-item">
                        <label className="custom-checkbox">
                            <input
                                type="checkbox"
                                id={option.id}
                                checked={options[option.id] || false}
                                onChange={(e) => handleCheckboxChange(option.id, e.target.checked)}
                                disabled={isLoading}
                            />
                            <span className="checkmark"></span>
                            <span className="checkbox-label-text">{option.label}</span>
                        </label>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CheckboxSection;
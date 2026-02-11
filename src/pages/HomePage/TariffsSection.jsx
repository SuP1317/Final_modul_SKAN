import React, { useMemo, useCallback } from 'react';
import './HomePage.css';

const TariffsSection = ({ currentTariff, onTariffChange, isAuthenticated }) => {
    // Данные тарифов
    const tariffs = useMemo(() => [
        {
            id: 'beginner',
            name: 'Beginner',
            subtitle: 'Для небольшого исследования',
            price: '799 ₽',
            oldPrice: '1 200 ₽',
            installment: 'или 150 ₽/мес. при рассрочке на 24 мес.',
            features: [
                'Безлимитная история запросов',
                'Безопасная сделка',
                'Поддержка 24/7'
            ],
            icon: '/images/beginner-icon.png',
            headerColor: '#FFB64F',
            isPopular: false
        },
        {
            id: 'pro',
            name: 'Pro',
            subtitle: 'Для HR и фрилансеров',
            price: '1 299 ₽',
            oldPrice: '2 600 ₽',
            installment: 'или 279 ₽/мес. при рассрочке на 24 мес.',
            features: [
                'Все пункты тарифа Beginner',
                'Эспорт истории',
                'Рекомендации по приоритетам'
            ],
            icon: '/images/pro-icon.png',
            headerColor: '#7CE3E1',
            isPopular: true
        },
        {
            id: 'business',
            name: 'Business',
            subtitle: 'Для корпоративных клиентов',
            price: '2 379 ₽',
            oldPrice: '3 700 ₽',
            installment: '',
            features: [
                'Все пункты тарифа Pro',
                'Безлимитное количество запросов',
                'Приоритетная поддержка'
            ],
            icon: '/images/business-icon.png',
            headerColor: '#000000',
            isPopular: false
        }
    ], []);

    const handleTariffClick = useCallback((tariffName, e) => {
        e.preventDefault();
        
        if (isAuthenticated && currentTariff === tariffName) {
            // Если это текущий тариф, показываем сообщение
            alert('Вы уже используете этот тариф');
            return;
        }
        
        if (isAuthenticated) {
            const confirmChange = window.confirm(
                `Вы уверены, что хотите перейти на тариф "${tariffName}"?`
            );
            if (confirmChange) {
                onTariffChange(tariffName);
            }
        } else {
            const confirmLogin = window.confirm(
                'Для изменения тарифа необходимо авторизоваться. Перейти на страницу входа?'
            );
            if (confirmLogin) {
                // Перенаправление на логин через контекст
                window.location.href = '/login';
            }
        }
    }, [isAuthenticated, currentTariff, onTariffChange]);

    return (
        <section className="tariffs" id="tariffs">
            <div className="container">
                <h2 className="section-title">НАШИ ТАРИФЫ</h2>
                
                <div className="tariffs-grid">
                    {tariffs.map(tariff => {
                        const isCurrent = currentTariff === tariff.name;
                        
                        return (
                            <TariffCard
                                key={tariff.id}
                                tariff={tariff}
                                isCurrent={isCurrent}
                                isAuthenticated={isAuthenticated}
                                onClick={handleTariffClick}
                            />
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

// Вспомогательный компонент карточки тарифа
const TariffCard = ({ tariff, isCurrent, isAuthenticated, onClick }) => {
    const headerStyle = {
        backgroundColor: tariff.headerColor,
        color: tariff.headerColor === '#000000' ? 'white' : '#000000'
    };

    const buttonText = isCurrent && isAuthenticated 
        ? 'Перейти в личный кабинет' 
        : 'Подробнее';

    const buttonClass = isCurrent && isAuthenticated 
        ? 'btn btn-tariff current-tariff-btn' 
        : 'btn btn-tariff';

    return (
        <div className={`tariff-card ${isCurrent ? 'current-tariff' : ''}`}>
            <div className="tariff-header" style={headerStyle}>
                <div className="tariff-header-content">
                    <div className="tariff-info">
                        <h3 className="tariff-name">{tariff.name}</h3>
                        <p className="tariff-subtitle">{tariff.subtitle}</p>
                    </div>
                    <div className="tariff-icon">
                        <img 
                            src={tariff.icon} 
                            alt={`${tariff.name} иконка`} 
                            className="tariff-icon-img" 
                        />
                    </div>
                </div>
            </div>
            
            {isCurrent && isAuthenticated && (
                <div className="tariff-badge">
                    Текущий тариф
                </div>
            )}
            
            <div className="tariff-pricing">
                <div className="price-container">
                    <div className="tariff-price">{tariff.price}</div>
                    <div className="tariff-old-price">{tariff.oldPrice}</div>
                </div>
                {tariff.installment && (
                    <p className="tariff-installment">{tariff.installment}</p>
                )}
            </div>
            
            <div className="tariff-features">
                <h4 className="features-title">В тариф входит:</h4>
                <ul className="features-list">
                    {tariff.features.map((feature, index) => (
                        <li key={index} className="feature-item">
                            <img 
                                src="/images/1.png" 
                                alt="✓" 
                                className="check-icon" 
                            />
                            {feature}
                        </li>
                    ))}
                </ul>
            </div>
            
            <button
                className={buttonClass}
                onClick={(e) => onClick(tariff.name, e)}
                disabled={isCurrent && isAuthenticated}
            >
                {buttonText}
            </button>
        </div>
    );
};

export default TariffsSection;
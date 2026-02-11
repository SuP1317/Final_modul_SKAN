import React, { useState, useCallback, useMemo } from 'react';
import './HomePage.css';

const FeaturesSection = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    
    // Данные карточек
    const features = useMemo(() => [
        {
            id: 1,
            title: 'Высокая и оперативная скорость обработки заявки.',
            icon: '/images/icons8-time.png',
            alt: 'Иконка скорости'
        },
        {
            id: 2,
            title: 'Огромная комплексная база данных, обеспечивающая объективный ответ на запрос.',
            icon: '/images/icons8-find.png',
            alt: 'Иконка времени'
        },
        {
            id: 3,
            title: 'Защита конфиденциальных сведений, не подлежащих разглашению по федеральному законодательству.',
            icon: '/images/icons8-secret.png',
            alt: 'Иконка защиты'
        },
        {
            id: 4,
            title: 'Высокая и оперативная скорость обработки заявки.',
            icon: '/images/icons8-time.png',
            alt: 'Иконка скорости'
        },
        {
            id: 5,
            title: 'Огромная комплексная база данных, обеспечивающая объективный ответ на запрос.',
            icon: '/images/icons8-find.png',
            alt: 'Иконка времени'
        },
        {
            id: 6,
            title: 'Защита конфиденциальных сведений, не подлежащих разглашению по федеральному законодательству.',
            icon: '/images/icons8-secret.png',
            alt: 'Иконка защиты'
        }
    ], []);
    
    const slidesPerView = 3;
    const totalSlides = Math.ceil(features.length / slidesPerView);
    
    const handlePrevSlide = useCallback(() => {
        setCurrentSlide(prev => Math.max(prev - 1, 0));
    }, []);
    
    const handleNextSlide = useCallback(() => {
        setCurrentSlide(prev => Math.min(prev + 1, totalSlides - 1));
    }, [totalSlides]);
    
    // Видимые карточки
    const visibleFeatures = features.slice(
        currentSlide * slidesPerView,
        currentSlide * slidesPerView + slidesPerView
    );

    return (
        <section className="features">
            <div className="container">
                <h2 className="section-title">ПОЧЕМУ ИМЕННО МЫ</h2>
                
                <div className="features-slider">
                    <button 
                        className={`slider-arrow slider-arrow-prev ${currentSlide === 0 ? 'disabled' : ''}`}
                        onClick={handlePrevSlide}
                        disabled={currentSlide === 0}
                        aria-label="Предыдущая карточка"
                    >
                        <img 
                            src="/images/left.png" 
                            alt="Предыдущая" 
                            className="arrow-icon" 
                        />
                    </button>
                    
                    <div className="slider-viewport">
                        <div className="features-grid">
                            {visibleFeatures.map(feature => (
                                <FeatureCard 
                                    key={feature.id}
                                    title={feature.title}
                                    icon={feature.icon}
                                    alt={feature.alt}
                                />
                            ))}
                        </div>
                    </div>
                    
                    <button 
                        className={`slider-arrow slider-arrow-next ${currentSlide >= totalSlides - 1 ? 'disabled' : ''}`}
                        onClick={handleNextSlide}
                        disabled={currentSlide >= totalSlides - 1}
                        aria-label="Следующая карточка"
                    >
                        <img 
                            src="/images/right.png" 
                            alt="Следующая" 
                            className="arrow-icon" 
                        />
                    </button>
                </div>
                
                <div className="slider-dots">
                    {Array.from({ length: totalSlides }).map((_, index) => (
                        <button
                            key={index}
                            className={`slider-dot ${index === currentSlide ? 'active' : ''}`}
                            onClick={() => setCurrentSlide(index)}
                            aria-label={`Перейти к слайду ${index + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

// Вспомогательный компонент карточки
const FeatureCard = ({ title, icon, alt }) => (
    <div className="feature-card">
        <div className="feature-icon">
            <img src={icon} alt={alt} className="feature-card-img" />
        </div>
        <p className="feature-title">{title}</p>
    </div>
);

export default FeaturesSection;
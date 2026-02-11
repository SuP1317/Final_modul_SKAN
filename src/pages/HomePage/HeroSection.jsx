import React from 'react';
import './HomePage.css';

const HeroSection = ({ isAuthenticated, onRequestData }) => {
    return (
        <section className="hero" id="home">
            <div className="container hero-container">
                <div className="hero-content">
                    <h1 className="hero-title">
                        СЕРВИС ПО ПОИСКУ ПУБЛИКАЦИЙ <br /> О КОМПАНИИ ПО ЕГО ИНН
                    </h1>
                    <p className="hero-description">
                        Комплексный анализ публикаций, получение данных в формате PDF на электронную почту.
                    </p>
                    <button 
                        className="btn btn-primary btn-large"
                        onClick={onRequestData}
                        id="requestDataBtn"
                    >
                        {isAuthenticated ? 'Запросить данные' : 'Запросить данные'}
                    </button>
                </div>
                <div className="hero-image">
                    <img 
                        src="/images/hero.png" 
                        alt="Анализ публикаций компании" 
                        className="hero-img" 
                    />
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
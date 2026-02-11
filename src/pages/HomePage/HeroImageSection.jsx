import React from 'react';
import './HomePage.css';

const HeroImageSection = () => {
    return (
        <section className="hero-image">
            <div className="container">
                <div className="hero-image-wrapper">
                    <img 
                        src="/images/hero2.png" 
                        alt="Анализ публикаций компании" 
                        className="hero-img" 
                    />
                </div>
            </div>
        </section>
    );
};

export default HeroImageSection;
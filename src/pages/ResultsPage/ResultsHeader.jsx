import React from 'react';
import './ResultsPage.css';

const ResultsHeader = () => {
    return (
        <div className="top-section">
            {/* Заголовок */}
            <div className="page-header">
                <h1>ИЩЕМ. СКОРО БУДУТ РЕЗУЛЬТАТЫ</h1>
                <p className="subtitle">
                    Поиск может занять некоторое время,<br />
                    просим сохранять терпение.
                </p>
            </div>

            {/* Картинки справа */}
            <div className="header-images">
                <img 
                    src="/images/results-hero.png" 
                    alt="Главная иллюстрация поиска" 
                    className="search-image3" 
                />
            </div>
        </div>
    );
};

export default ResultsHeader;
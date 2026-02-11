import React from 'react';
import './SearchPage.css';

const ImageContainer = () => {
    return (
        <div className="image-container">
            {/* Контейнер для маленьких картинок */}
            <div className="small-images-container">
                <img 
                    src="/images/document-search.png" 
                    alt="Поиск документов" 
                    className="search-image1" 
                />
                <img 
                    src="/images/folders.png" 
                    alt="Папки с документами" 
                    className="search-image2" 
                />
            </div>
            
            {/* Большая картинка */}
            <img 
                src="/images/search-hero.png" 
                alt="Главная иллюстрация поиска" 
                className="search-image3" 
            />
        </div>
    );
};

export default ImageContainer;
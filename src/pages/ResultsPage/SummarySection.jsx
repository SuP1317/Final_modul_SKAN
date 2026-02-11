import React, { useState, useEffect, useRef } from 'react';
import './ResultsPage.css';

const SummarySection = ({ summaryData, totalFound }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [visibleColumns, setVisibleColumns] = useState(5);
    const tableContainerRef = useRef(null);
    const tableRef = useRef(null);

    const dates = summaryData?.dates || [];
    const data = summaryData?.data || [];

    // Расчет количества видимых колонок при изменении размера окна
    useEffect(() => {
        const calculateVisibleColumns = () => {
            if (!tableContainerRef.current) return 5;
            
            const containerWidth = tableContainerRef.current.clientWidth;
            // Ширина первой колонки фиксирована 133px
            const firstColumnWidth = 133;
            // Ширина каждой колонки данных
            const columnWidth = 90;
            // Отступы и padding
            const padding = 40;
            
            const availableWidth = containerWidth - firstColumnWidth - padding;
            const columns = Math.max(1, Math.floor(availableWidth / columnWidth));
            
            // Ограничиваем количество колонок до реального количества дат
            return Math.min(columns, dates.length);
        };

        const handleResize = () => {
            setVisibleColumns(calculateVisibleColumns());
            setCurrentIndex(0); // Сброс позиции при изменении размера
        };

        handleResize(); // Первоначальный расчет
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [dates.length]);

    // Максимальный индекс для прокрутки
    const maxIndex = Math.max(0, dates.length - visibleColumns);

    // Обработчики кнопок
    const handlePrev = () => {
        setCurrentIndex(prev => Math.max(0, prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex(prev => Math.min(maxIndex, prev + 1));
    };

    // Получаем видимые данные
    const visibleDates = dates.slice(currentIndex, currentIndex + visibleColumns);
    const visibleData = data.slice(currentIndex, currentIndex + visibleColumns);

    // Если нет данных
    if (dates.length === 0) {
        return (
            <div className="summary-section">
                <h2 className="summary-title">ОБЩАЯ СВОДКА</h2>
                <div className="no-data">Нет данных для отображения</div>
            </div>
        );
    }

    return (
        <div className="summary-section">
            <h2 className="summary-title">ОБЩАЯ СВОДКА</h2>
            
            <div className="stats-main">
                <span className="found-text">Найдено</span>
                <span className="total-found">{totalFound?.toLocaleString() || 0}</span>
                <span className="found-text">вариантов</span>
            </div>
            
            <div className="stats-container">
                <div className="table-slider">
                    {/* Кнопка "Назад" */}
                    <button 
                        className={`slider-button prev-button ${currentIndex === 0 ? 'disabled' : ''}`}
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        aria-label="Предыдущий период"
                    >
                        <img src="/images/left.png" alt="Предыдущий" />
                    </button>
                    
                    {/* Контейнер таблицы */}
                    <div className="table-wrapper" ref={tableContainerRef}>
                        <div className="table-container">
                            <table className="stats-table">
                                <thead>
                                    <tr>
                                        <th className="first-col">Период</th>
                                        {visibleDates.map((date, index) => (
                                            <th key={index}>{date}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="total-row">
                                        <td className="first-col">Всего</td>
                                        {visibleData.map((item, index) => (
                                            <td key={index}>{item.total}</td>
                                        ))}
                                    </tr>
                                    <tr className="risk-row">
                                        <td className="first-col">Риски</td>
                                        {visibleData.map((item, index) => (
                                            <td key={index}>{item.risk}</td>
                                        ))}
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    
                    {/* Кнопка "Вперед" */}
                    <button 
                        className={`slider-button next-button ${currentIndex >= maxIndex ? 'disabled' : ''}`}
                        onClick={handleNext}
                        disabled={currentIndex >= maxIndex}
                        aria-label="Следующий период"
                    >
                        <img src="/images/right.png" alt="Следующий" />
                    </button>
                </div>
                
                {/* Индикатор страниц */}
                {maxIndex > 0 && (
                    <div className="slider-indicator">
                        <span>
                            {currentIndex + 1} / {maxIndex + 1}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SummarySection;
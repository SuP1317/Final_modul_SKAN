import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import ResultsHeader from './ResultsHeader';
import SummarySection from './SummarySection';
import DocumentsSection from './DocumentsSection';
import ResultsFooter from './ResultsFooter';
import SearchHeader from '../SearchPage/SearchHeader';
import './ResultsPage.css';

const ResultsPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, loading: authLoading } = useAuth();
    const { state: { searchResults } } = useApp();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [summaryData, setSummaryData] = useState(null);
    const [documents, setDocuments] = useState([]);

    // Проверка авторизации
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            navigate('/auth?form=login', { 
                state: { from: '/results' } 
            });
        }
    }, [isAuthenticated, authLoading, navigate]);

    // ========== ТЕСТОВЫЕ ДАННЫЕ ==========
    const getMockSummaryData = () => {
        const today = new Date();
        const dates = [];
        const data = [];
        
        for (let i = 9; i >= 0; i--) {
            const date = new Date(today);
            date.setMonth(date.getMonth() - i);
            
            const dateStr = date.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
            
            dates.push(dateStr);
            data.push({
                date: dateStr,
                total: Math.floor(Math.random() * 30) + 10,
                risk: Math.floor(Math.random() * 8) + 1
            });
        }
        
        const total = data.reduce((sum, item) => sum + item.total, 0);
        const risk = data.reduce((sum, item) => sum + item.risk, 0);
        
        return {
            total,
            risk,
            data,
            dates
        };
    };

    // Мок данные для демонстрации - С УНИКАЛЬНЫМИ ID!
    const getMockDocuments = (count = 6) => {
        const titles = [
            'Скиллфактори - лучшая онлайн-школа для будущих айтишников',
            'Работа в Data Science в 2022 году: тренды, навыки и обзор специализаций',
            'Нейросети в 2024: прорыв в обработке естественного языка',
            'Кибербезопасность: новые вызовы и решения для бизнеса',
            'Облачные технологии: тренды и прогнозы на ближайшие годы',
            'Искусственный интеллект в медицине: диагностика и лечение',
            'Блокчейн и криптовалюты: будущее финансовых технологий',
            'DevOps практики: автоматизация и CI/CD в современных проектах',
            'Мобильная разработка: React Native vs Flutter в 2024',
            'Как стать разработчиком с нуля: опыт студентов Skillfactory'
        ];
        
        const sources = [
            'Комсомольская правда KP.RU', 'VC.RU', 'Хабр', 'Forbes', 
            'РБК', 'TAdviser', 'CNews', 'РИА Новости', 'ТАСС', 'Интерфакс'
        ];

        const issueDates = [
            '13.09.2021', '15.10.2021', '20.11.2021', '05.12.2021', 
            '18.01.2022', '22.02.2022', '10.03.2022', '05.04.2022', 
            '17.05.2022', '30.06.2022'
        ];

        const documents = [];
        
        for (let i = 0; i < count; i++) {
            // Генерируем АБСОЛЮТНО УНИКАЛЬНЫЙ ID для каждого документа
            const uniqueId = `doc_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 10)}`;
            
            documents.push({
                id: uniqueId,
                issueDate: issueDates[i % issueDates.length],
                source: { 
                    name: sources[i % sources.length]
                },
                title: {
                    text: titles[i % titles.length]
                },
                content: {
                    markup: `
                        <p>${titles[i % titles.length]}. Подробное описание и анализ текущей ситуации в отрасли. 
                        Эксперты отмечают значительный рост интереса к данной теме в последнее время.</p>
                        <img src="/images/card-result${(i % 2) + 1}.png" alt="Иллюстрация новости" class="document-image" />
                        <p>Дополнительная информация по теме. В современном мире технологии развиваются 
                        стремительными темпами, что требует постоянного обучения и адаптации. 
                        Компании активно внедряют новые решения для повышения эффективности бизнеса.</p>
                    `
                },
                attributes: {
                    isTechNews: i % 2 === 0,
                    isAnnouncement: i % 3 === 0,
                    isDigest: i % 5 === 0,
                    wordCount: 1500 + Math.floor(Math.random() * 3000)
                },
                url: '#',
                tag: {
                    type: i % 2 === 0 ? 'Технические новости' : 
                          i % 3 === 0 ? 'Анонсы и события' : 'Сводки новостей',
                    color: i % 2 === 0 ? '#7CE3E1' : 
                           i % 3 === 0 ? '#5970FF' : '#FFB64F'
                }
            });
        }
        
        return documents;
    };
    // ======================================

    // Загрузка данных
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError(null);

                console.log('📊 Загружаем тестовые данные');
                
                // СВОДКА - 10 колонок
                const mockSummary = getMockSummaryData();
                setSummaryData(mockSummary);
                
                // ДОКУМЕНТЫ - 6 штук при первой загрузке
                const mockDocs = getMockDocuments(6);
                setDocuments(mockDocs);

            } catch (err) {
                console.error('❌ Ошибка загрузки данных:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    // Форматирование данных сводки (ДЛЯ РЕАЛЬНОГО API)
    const formatSummaryData = (histogramsData) => {
        if (!histogramsData || !histogramsData.data) {
            return getMockSummaryData();
        }

        const totalData = histogramsData.data.find(d => d.histogramType === 'totalDocuments');
        const riskData = histogramsData.data.find(d => d.histogramType === 'riskFactors');

        if (!totalData?.data || !riskData?.data) {
            return getMockSummaryData();
        }

        const dates = totalData.data.map(item => {
            const date = new Date(item.date);
            return date.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        });
        
        const data = dates.map((date, index) => ({
            date,
            total: totalData.data[index]?.value || 0,
            risk: riskData.data[index]?.value || 0
        }));

        const total = data.reduce((sum, item) => sum + item.total, 0);
        const risk = data.reduce((sum, item) => sum + item.risk, 0);

        return {
            total,
            risk,
            data,
            dates
        };
    };

    // Обработчик кнопки "Показать больше"
    const handleShowMore = async () => {
        try {
            // Загружаем еще 3 документа с УНИКАЛЬНЫМИ ID
            const newDocuments = getMockDocuments(3);
            setDocuments(prev => [...prev, ...newDocuments]);
        } catch (error) {
            console.error('❌ Ошибка загрузки документов:', error);
        }
    };

    // Обработчик возврата к поиску
    const handleBackToSearch = () => {
        navigate('/search');
    };

    if (authLoading || loading) {
        return (
            <div className="loading-container">
                <div className="loader"></div>
                <p>Загрузка результатов...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <h2>Ошибка</h2>
                <p>{error}</p>
                <button 
                    className="btn btn-primary"
                    onClick={handleBackToSearch}
                >
                    Вернуться к поиску
                </button>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="results-page">
            <SearchHeader />
            
            <main className="main">
                <div className="container">
                    <ResultsHeader />
                    
                    {summaryData && (
                        <SummarySection 
                            summaryData={summaryData}
                            totalFound={summaryData.total}
                        />
                    )}
                    
                    <DocumentsSection 
                        documents={documents}
                        onShowMore={handleShowMore}
                        hasMore={documents.length < 20} // Можно загружать до 20 документов
                    />
                </div>
            </main>
            
            <ResultsFooter />
        </div>
    );
};

export default ResultsPage;
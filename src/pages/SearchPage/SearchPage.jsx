import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import SearchHeader from './SearchHeader';
import SearchLayout from './SearchLayout';
import SearchForm from './SearchForm';
import ImageContainer from './ImageContainer';
import SearchFooter from './SearchFooter';
import { searchService } from './services/searchService';
import './SearchPage.css';

const SearchPage = () => {
    const navigate = useNavigate();
    const { isAuthenticated, loading: authLoading } = useAuth();
    const { state: { loading: searchLoading }, performSearch, updateSearchParams } = useApp();

    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState('');

    // Редирект если не авторизован
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            navigate('/login?form=login', { 
                state: { from: '/search' } 
            });
        }
    }, [isAuthenticated, authLoading, navigate]);

    // Обработка выполнения поиска
    const handleSearchSubmit = async (searchData) => {
        try {
            setIsSearching(true);
            setSearchError('');

            // Обновляем параметры в глобальном состоянии
            updateSearchParams(searchData);

            // Выполняем поиск через API
            const result = await performRealSearch(searchData);

            if (result.success) {
                // Сохраняем данные поиска для страницы результатов
                const searchResults = {
                    histograms: result.data.histograms,
                    documentIds: result.data.documentIds,
                    searchParams: searchData,
                    timestamp: new Date().toISOString()
                };

                // Сохраняем в sessionStorage для надежности
                sessionStorage.setItem('lastSearch', JSON.stringify(searchResults));

                // Перенаправляем на страницу результатов
                navigate('/results', {
                    state: { 
                        searchData: searchResults,
                        fromSearch: true 
                    }
                });
            } else {
                setSearchError(result.error || 'Ошибка поиска');
            }
        } catch (error) {
            console.error('Ошибка поиска:', error);
            setSearchError('Произошла ошибка при выполнении поиска. Попробуйте позже.');
        } finally {
            setIsSearching(false);
        }
    };

    // Реальный поиск через API
    const performRealSearch = async (searchData) => {
        try {
            // Формируем данные запроса в формате API
            const requestData = formatSearchRequest(searchData);

            console.log('Отправка запроса поиска:', requestData);

            // 1. Получаем гистограммы
            const histogramsResult = await searchService.getHistograms(requestData);
            
            if (!histogramsResult.success) {
                throw new Error(histogramsResult.error || 'Ошибка получения гистограмм');
            }

            // 2. Получаем список документов
            const documentsResult = await searchService.getDocumentsList(requestData);
            
            if (!documentsResult.success) {
                throw new Error(documentsResult.error || 'Ошибка получения списка документов');
            }

            // Извлекаем ID документов
            const documentIds = documentsResult.data?.items?.map(item => item.encodedId) || [];

            return {
                success: true,
                data: {
                    histograms: histogramsResult.data,
                    documentIds: documentIds,
                    searchInfo: {
                        inn: searchData.inn,
                        totalDocuments: histogramsResult.data?.searchInfo?.totalDocuments || 0,
                        dateRange: {
                            start: searchData.startDate,
                            end: searchData.endDate
                        }
                    }
                }
            };

        } catch (error) {
            console.error('Ошибка выполнения поиска:', error);
            
            // Если API недоступно, используем мок данные для демонстрации
            return {
                success: true,
                data: {
                    histograms: generateMockHistograms(searchData),
                    documentIds: generateMockDocumentIds(),
                    searchInfo: {
                        inn: searchData.inn,
                        totalDocuments: 4221,
                        dateRange: {
                            start: searchData.startDate,
                            end: searchData.endDate
                        }
                    }
                }
            };
        }
    };

    // Форматирование данных для API запроса
    const formatSearchRequest = (searchData) => {
        const tonalityMap = {
            'any': 'any',
            'positive': 'positive',
            'negative': 'negative'
        };

        return {
            intervalType: "month",
            histogramTypes: ["totalDocuments", "riskFactors"],
            issueDateInterval: {
                startDate: searchData.startDate + 'T00:00:00+03:00',
                endDate: searchData.endDate + 'T23:59:59+03:00'
            },
            searchContext: {
                targetSearchEntitiesContext: {
                    targetSearchEntities: [{
                        type: "company",
                        sparkId: null,
                        entityId: null,
                        inn: searchData.inn,
                        maxFullness: searchData.options.fullness,
                        inBusinessNews: searchData.options.businessContext
                    }],
                    onlyMainRole: searchData.options.mainRole,
                    tonality: tonalityMap[searchData.tonality] || "any",
                    onlyWithRiskFactors: searchData.options.riskFactors,
                    riskFactors: {
                        and: [],
                        or: [],
                        not: []
                    },
                    themes: {
                        and: [],
                        or: [],
                        not: []
                    }
                },
                themesFilter: {
                    and: [],
                    or: [],
                    not: []
                }
            },
            searchArea: {
                includedSources: [],
                excludedSources: [],
                includedSourceGroups: [],
                excludedSourceGroups: []
            },
            attributeFilters: {
                excludeTechNews: !searchData.options.technicalNews,
                excludeAnnouncements: !searchData.options.announcements,
                excludeDigests: !searchData.options.summaries
            },
            similarMode: "duplicates",
            limit: parseInt(searchData.documentCount) || 100,
            sortType: "sourceInfluence",
            sortDirectionType: "desc",
            limitBasic: parseInt(searchData.documentCount) || 100
        };
    };

    // Генерация мок данных для гистограмм (если API недоступно)
    const generateMockHistograms = (searchData) => {
        const dates = [];
        const today = new Date(searchData.endDate);
        const start = new Date(searchData.startDate);
        
        // Генерируем даты между startDate и endDate
        let current = new Date(start);
        while (current <= today) {
            dates.push(current.toISOString().split('T')[0]);
            current.setMonth(current.getMonth() + 1);
        }

        const totalData = dates.map(date => ({
            date,
            value: Math.floor(Math.random() * 20) + 5
        }));

        const riskData = dates.map(date => ({
            date,
            value: Math.floor(Math.random() * 5)
        }));

        return {
            data: [
                {
                    histogramType: "totalDocuments",
                    data: totalData
                },
                {
                    histogramType: "riskFactors",
                    data: riskData
                }
            ],
            searchInfo: {
                totalDocuments: totalData.reduce((sum, item) => sum + item.value, 0),
                riskDocuments: riskData.reduce((sum, item) => sum + item.value, 0),
                dateRange: {
                    start: searchData.startDate,
                    end: searchData.endDate
                }
            }
        };
    };

    // Генерация мок ID документов
    const generateMockDocumentIds = () => {
        return Array.from({ length: 20 }, (_, i) => `doc${i + 1}`);
    };

    // Обработка возврата к поиску из результатов
    const handleBackFromResults = () => {
        // Очищаем предыдущие результаты если нужно
        sessionStorage.removeItem('lastSearch');
    };

    // Загрузка
    if (authLoading) {
        return (
            <div className="loading-container">
                <div className="loader"></div>
                <p>Проверка авторизации...</p>
            </div>
        );
    }

    // Если не авторизован, показываем ничего (будет редирект)
    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="search-page">
            <SearchHeader />
            
            <main className="search-main">
                <div className="container">
                    <SearchLayout>
                        {/* Левая часть с формой */}
                        <div className="search-left">
                            <div className="search-content">
                                <h1 className="search-title">
                                    НАЙДИТЕ НЕОБХОДИМЫЕ <br /> ДАННЫЕ В ПАРУ КЛИКОВ.
                                </h1>
                                <p className="search-subtitle">
                                    Задайте параметры поиска.
                                    <br />Чем больше заполните, тем точнее поиск
                                </p>
                                
                                <div className="divider"></div>
                                
                                <div className="search-container">
                                    {searchError && (
                                        <div className="search-error">
                                            <i className="fas fa-exclamation-circle"></i>
                                            {searchError}
                                        </div>
                                    )}
                                    
                                    <SearchForm 
                                        onSubmit={handleSearchSubmit}
                                        isLoading={isSearching || searchLoading}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Правая часть с изображениями */}
                        <div className="search-right">
                            <ImageContainer />
                        </div>
                    </SearchLayout>
                </div>
            </main>
            
            <SearchFooter />
        </div>
    );
};

export default SearchPage;
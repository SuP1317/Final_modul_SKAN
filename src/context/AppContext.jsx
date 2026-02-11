import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { searchService } from '../pages/SearchPage/services/searchService';

// Типы действий
const ActionTypes = {
    SET_LOADING: 'SET_LOADING',
    SET_ERROR: 'SET_ERROR',
    SET_SEARCH_RESULTS: 'SET_SEARCH_RESULTS',
    SET_LIMITS: 'SET_LIMITS',
    SET_SEARCH_PARAMS: 'SET_SEARCH_PARAMS',
    UPDATE_SEARCH_PARAM: 'UPDATE_SEARCH_PARAM',
    RESET_SEARCH: 'RESET_SEARCH',
    SET_DOCUMENTS: 'SET_DOCUMENTS',
    ADD_DOCUMENTS: 'ADD_DOCUMENTS',
    SET_HISTOGRAMS: 'SET_HISTOGRAMS'
};

// Начальное состояние
const initialState = {
    loading: false,
    error: null,
    searchResults: null,
    searchParams: {
        inn: '',
        tonality: 'any',
        documentCount: '',
        startDate: '',
        endDate: '',
        options: {
            fullness: false,
            businessContext: false,
            mainRole: false,
            riskFactors: false,
            technicalNews: false,
            announcements: false,
            summaries: false
        }
    },
    limits: {
        usedCompanyCount: 0,
        companyLimit: 0,
        loading: true
    },
    documents: [],
    histograms: null,
    hasMoreDocuments: true
};

// Редьюсер
function appReducer(state, action) {
    switch (action.type) {
        case ActionTypes.SET_LOADING:
            return { ...state, loading: action.payload };
        
        case ActionTypes.SET_ERROR:
            return { ...state, error: action.payload, loading: false };
        
        case ActionTypes.SET_SEARCH_RESULTS:
            return { 
                ...state, 
                searchResults: action.payload, 
                loading: false,
                documents: action.payload.documents || [],
                histograms: action.payload.histograms || null
            };
        
        case ActionTypes.SET_LIMITS:
            return {
                ...state,
                limits: { ...action.payload, loading: false }
            };
        
        case ActionTypes.SET_SEARCH_PARAMS:
            return { ...state, searchParams: action.payload };
        
        case ActionTypes.UPDATE_SEARCH_PARAM:
            return {
                ...state,
                searchParams: {
                    ...state.searchParams,
                    ...action.payload
                }
            };
        
        case ActionTypes.RESET_SEARCH:
            return {
                ...state,
                searchResults: null,
                searchParams: initialState.searchParams,
                documents: [],
                histograms: null,
                hasMoreDocuments: true
            };
        
        case ActionTypes.SET_DOCUMENTS:
            return {
                ...state,
                documents: action.payload,
                loading: false
            };
        
        case ActionTypes.ADD_DOCUMENTS:
            return {
                ...state,
                documents: [...state.documents, ...action.payload],
                loading: false
            };
        
        case ActionTypes.SET_HISTOGRAMS:
            return {
                ...state,
                histograms: action.payload,
                loading: false
            };
        
        default:
            return state;
    }
}

// Создаем контекст
const AppContext = createContext();

// Провайдер
export const AppProvider = ({ children }) => {
    const [state, dispatch] = useReducer(appReducer, initialState);

    // Загружаем лимиты при монтировании
    useEffect(() => {
        loadLimits();
    }, []);

    // Загрузка лимитов
    const loadLimits = async () => {
        try {
            dispatch({ 
                type: ActionTypes.SET_LIMITS, 
                payload: { 
                    usedCompanyCount: 34, 
                    companyLimit: 100, 
                    loading: false 
                }
            });
        } catch (error) {
            console.error('Ошибка загрузки лимитов:', error);
        }
    };

    // Форматирование данных для API запроса
    const formatSearchRequest = (params) => {
        const tonalityMap = {
            'any': 'any',
            'positive': 'positive',
            'negative': 'negative'
        };

        return {
            intervalType: "month",
            histogramTypes: ["totalDocuments", "riskFactors"],
            issueDateInterval: {
                startDate: params.startDate + 'T00:00:00+03:00',
                endDate: params.endDate + 'T23:59:59+03:00'
            },
            searchContext: {
                targetSearchEntitiesContext: {
                    targetSearchEntities: [{
                        type: "company",
                        sparkId: null,
                        entityId: null,
                        inn: params.inn,
                        maxFullness: params.options.fullness,
                        inBusinessNews: params.options.businessContext
                    }],
                    onlyMainRole: params.options.mainRole,
                    tonality: tonalityMap[params.tonality] || "any",
                    onlyWithRiskFactors: params.options.riskFactors,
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
                excludeTechNews: !params.options.technicalNews,
                excludeAnnouncements: !params.options.announcements,
                excludeDigests: !params.options.summaries
            },
            similarMode: "duplicates",
            limit: parseInt(params.documentCount) || 100,
            sortType: "sourceInfluence",
            sortDirectionType: "desc",
            limitBasic: parseInt(params.documentCount) || 100
        };
    };

    // Генерация мок данных для тестирования
    const generateMockHistograms = (params) => {
        const dates = [];
        const today = new Date(params.endDate);
        const start = new Date(params.startDate);
        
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
                inn: params.inn,
                totalDocuments: totalData.reduce((sum, item) => sum + item.value, 0),
                riskDocuments: riskData.reduce((sum, item) => sum + item.value, 0),
                dateRange: {
                    start: params.startDate,
                    end: params.endDate
                },
                filters: {
                    maxFullness: params.options.fullness,
                    inBusinessNews: params.options.businessContext,
                    onlyMainRole: params.options.mainRole,
                    onlyWithRiskFactors: params.options.riskFactors,
                    excludeTechNews: !params.options.technicalNews,
                    excludeAnnouncements: !params.options.announcements,
                    excludeDigests: !params.options.summaries
                }
            }
        };
    };

    // Генерация мок документов
    const generateMockDocuments = (count = 2) => {
        const mockTitles = [
            'Скиллфактори - лучшая онлайн-школа для будущих айтишников',
            'Работа в Data Science в 2022 году: тренды, навыки и обзор специализаций',
            'Новые технологии в образовании: как AI меняет подход к обучению',
            'Цифровая трансформация бизнеса в условиях современных вызовов'
        ];
        
        const mockSources = [
            'Комсомольская правда KP.RU',
            'VC.RU',
            'Хабр',
            'Forbes'
        ];
        
        const mockContents = [
            `SkillFactory — школа для всех, кто хочет изменить свою карьеру и жизнь. 
             С 2016 года обучение прошло 20 000+ человек из 40 стран с 4 континентов.`,
            `Data Scientist — это специалист, который работает с большими массами данных, 
             чтобы с их помощью решить задачи бизнеса.`,
            `Искусственный интеллект активно внедряется в образовательный процесс, 
             предлагая персонализированные подходы к обучению.`,
            `Российские компании активно инвестируют в цифровые технологии 
             для оптимизации бизнес-процессов и повышения конкурентоспособности.`
        ];

        return Array.from({ length: count }, (_, i) => {
            const imageNum = (i % 2) + 1;
            const isTechNews = i % 2 === 0;
            
            return {
                id: `mock_doc_${i + 1}`,
                issueDate: i % 2 === 0 ? '13.09.2021' : '15.10.2021',
                source: {
                    name: mockSources[i % mockSources.length]
                },
                title: {
                    text: mockTitles[i % mockTitles.length]
                },
                content: {
                    markup: `
                        <p>${mockContents[i % mockContents.length]}</p>
                        <img src="/images/card-result${imageNum}.png" alt="Иллюстрация новости" class="document-image" />
                        <p>Дополнительная информация по теме. В современном мире технологии развиваются 
                           стремительными темпами, что требует постоянного обучения и адаптации.</p>
                    `
                },
                attributes: {
                    isTechNews,
                    isAnnouncement: !isTechNews && i % 3 === 0,
                    isDigest: !isTechNews && i % 3 === 1,
                    wordCount: Math.floor(Math.random() * 3000) + 1000
                },
                url: '#',
                tag: {
                    type: isTechNews ? 'Технические новости' : 
                          i % 3 === 0 ? 'Анонсы и события' : 'Сводки новостей',
                    color: isTechNews ? '#7CE3E1' : 
                           i % 3 === 0 ? '#5970FF' : '#FFB64F'
                }
            };
        });
    };

    // Выполнение поиска
    const performSearch = async (params) => {
        dispatch({ type: ActionTypes.SET_LOADING, payload: true });
        dispatch({ type: ActionTypes.SET_ERROR, payload: null });

        try {
            const requestData = formatSearchRequest(params);
            
            // Попробуем использовать реальный API
            let histogramsResult, documentIds = [];
            
            try {
                // 1. Получаем гистограммы
                histogramsResult = await searchService.getHistograms(requestData);
                
                if (!histogramsResult.success) {
                    throw new Error(histogramsResult.error || 'Ошибка API');
                }
                
                // 2. Получаем ID документов
                const documentsResult = await searchService.getDocumentsList(requestData);
                
                if (documentsResult.success && documentsResult.data?.items) {
                    documentIds = documentsResult.data.items.map(item => item.encodedId);
                }
                
            } catch (apiError) {
                console.log('Используем мок данные из-за ошибки API:', apiError.message);
                // Если API недоступно, используем мок данные
                histogramsResult = { 
                    success: true, 
                    data: generateMockHistograms(params) 
                };
                documentIds = Array.from({ length: 20 }, (_, i) => `doc${i + 1}`);
            }

            // Генерируем мок документы для начальной загрузки
            const initialDocuments = generateMockDocuments(2);

            const searchResults = {
                histograms: histogramsResult.data,
                documentIds,
                documents: initialDocuments,
                searchParams: params,
                timestamp: new Date().toISOString()
            };

            // Сохраняем в sessionStorage для восстановления при перезагрузке
            sessionStorage.setItem('lastSearch', JSON.stringify({
                ...searchResults,
                documents: initialDocuments.map(doc => ({ ...doc, content: { markup: '' } })) // Упрощаем для хранения
            }));

            dispatch({ 
                type: ActionTypes.SET_SEARCH_RESULTS, 
                payload: searchResults 
            });

            return { 
                success: true, 
                data: searchResults 
            };

        } catch (error) {
            console.error('Ошибка выполнения поиска:', error);
            
            const errorMessage = error.message.includes('API') 
                ? 'Сервис временно недоступен. Пожалуйста, попробуйте позже.' 
                : 'Произошла ошибка при выполнении поиска.';
            
            dispatch({ 
                type: ActionTypes.SET_ERROR, 
                payload: errorMessage 
            });
            
            return { 
                success: false, 
                error: errorMessage 
            };
        }
    };

    // Загрузка дополнительных документов
    const loadMoreDocuments = async () => {
        if (!state.searchResults || state.loading) return;

        try {
            dispatch({ type: ActionTypes.SET_LOADING, payload: true });

            // Генерируем дополнительные мок документы
            const newDocuments = generateMockDocuments(2);
            
            dispatch({ 
                type: ActionTypes.ADD_DOCUMENTS, 
                payload: newDocuments 
            });

            return { 
                success: true, 
                documents: newDocuments 
            };

        } catch (error) {
            console.error('Ошибка загрузки документов:', error);
            
            dispatch({ 
                type: ActionTypes.SET_ERROR, 
                payload: 'Ошибка загрузки документов' 
            });
            
            return { 
                success: false, 
                error: error.message 
            };
        }
    };

    // Загрузка гистограмм отдельно
    const loadHistograms = async (params) => {
        try {
            dispatch({ type: ActionTypes.SET_LOADING, payload: true });

            const requestData = formatSearchRequest(params);
            const result = await searchService.getHistograms(requestData);

            if (result.success) {
                dispatch({ 
                    type: ActionTypes.SET_HISTOGRAMS, 
                    payload: result.data 
                });
                
                return { 
                    success: true, 
                    data: result.data 
                };
            } else {
                throw new Error(result.error);
            }

        } catch (error) {
            console.error('Ошибка загрузки гистограмм:', error);
            
            // Используем мок данные в случае ошибки
            const mockHistograms = generateMockHistograms(params);
            dispatch({ 
                type: ActionTypes.SET_HISTOGRAMS, 
                payload: mockHistograms 
            });
            
            return { 
                success: true, 
                data: mockHistograms 
            };
        }
    };

    // Восстановление данных из sessionStorage
    const restoreSearchData = () => {
        try {
            const savedData = sessionStorage.getItem('lastSearch');
            if (savedData) {
                const parsedData = JSON.parse(savedData);
                
                dispatch({ 
                    type: ActionTypes.SET_SEARCH_RESULTS, 
                    payload: {
                        ...parsedData,
                        documents: parsedData.documents || []
                    }
                });
                
                return { 
                    success: true, 
                    data: parsedData 
                };
            }
            
            return { 
                success: false, 
                error: 'Нет сохраненных данных' 
            };

        } catch (error) {
            console.error('Ошибка восстановления данных:', error);
            return { 
                success: false, 
                error: error.message 
            };
        }
    };

    // Обновление параметров поиска
    const updateSearchParams = (params) => {
        dispatch({ type: ActionTypes.UPDATE_SEARCH_PARAM, payload: params });
    };

    // Сброс поиска
    const resetSearch = () => {
        dispatch({ type: ActionTypes.RESET_SEARCH });
        sessionStorage.removeItem('lastSearch');
    };

    // Получение гистограмм из текущих результатов
    const getCurrentHistograms = () => {
        return state.histograms || state.searchResults?.histograms;
    };

    // Получение документов из текущих результатов
    const getCurrentDocuments = () => {
        return state.documents.length > 0 
            ? state.documents 
            : state.searchResults?.documents || [];
    };

    // Проверка наличия больше документов для загрузки
    const hasMoreDocuments = () => {
        if (!state.searchResults?.documentIds) return false;
        return state.documents.length < state.searchResults.documentIds.length;
    };

    const value = {
        state,
        dispatch,
        performSearch,
        loadMoreDocuments,
        loadHistograms,
        restoreSearchData,
        updateSearchParams,
        resetSearch,
        loadLimits,
        getCurrentHistograms,
        getCurrentDocuments,
        hasMoreDocuments
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

// Хук для использования контекста
export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within AppProvider');
    }
    return context;
};

// Экспортируем типы действий для использования в других файлах
export { ActionTypes };
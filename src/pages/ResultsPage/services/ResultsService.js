const API_BASE_URL = 'https://gateway.scan-interfax.ru/api/v1';

class ResultsService {
    constructor() {
        this.requestTimeout = 10000;
    }

    // Универсальный метод для запросов
    async _makeRequest(endpoint, options = {}) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout);

        const token = localStorage.getItem('authToken');
        
        const defaultHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };

        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers: { ...defaultHeaders, ...options.headers },
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            return await response.json();

        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                throw new Error('Превышено время ожидания');
            }
            
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Не удалось подключиться к серверу');
            }
            
            throw error;
        }
    }

    // Получение гистограмм
    async getHistograms(searchData) {
        try {
            const response = await this._makeRequest('/objectsearch/histograms', {
                method: 'POST',
                body: JSON.stringify(searchData)
            });

            return {
                success: true,
                data: response
            };

        } catch (error) {
            console.error('Ошибка получения гистограмм:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Получение списка документов
    async getDocumentsList(searchData) {
        try {
            const response = await this._makeRequest('/objectsearch', {
                method: 'POST',
                body: JSON.stringify(searchData)
            });

            return {
                success: true,
                data: response
            };

        } catch (error) {
            console.error('Ошибка получения списка документов:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Получение содержимого документов
    async getDocumentsContent(documentIds) {
        try {
            const response = await this._makeRequest('/documents', {
                method: 'POST',
                body: JSON.stringify({ ids: documentIds })
            });

            return {
                success: true,
                data: response
            };

        } catch (error) {
            console.error('Ошибка получения содержимого документов:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Форматирование данных документа
    formatDocument(apiDoc) {
        if (!apiDoc.ok) {
            return null;
        }

        const doc = apiDoc.ok;
        
        // Форматирование даты
        const issueDate = doc.issueDate ? 
            new Date(doc.issueDate).toLocaleDateString('ru-RU') : 
            'Дата не указана';
        
        // Извлечение текста из markup
        const extractText = (markup) => {
            if (!markup) return '';
            
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = markup;
            return tempDiv.textContent || '';
        };

        // Определение типа документа
        let tagType = '';
        let tagColor = '#FFB64F';
        
        if (doc.attributes?.isTechNews) {
            tagType = 'Технические новости';
            tagColor = '#7CE3E1';
        } else if (doc.attributes?.isAnnouncement) {
            tagType = 'Анонсы и события';
            tagColor = '#5970FF';
        } else if (doc.attributes?.isDigest) {
            tagType = 'Сводки новостей';
            tagColor = '#FFB64F';
        }

        return {
            id: doc.id,
            issueDate,
            source: {
                name: doc.source?.name || 'Источник не указан'
            },
            title: {
                text: extractText(doc.title?.markup) || doc.title?.text || 'Без заголовка'
            },
            content: {
                markup: doc.content?.markup || '<p>Контент не доступен</p>'
            },
            attributes: {
                isTechNews: doc.attributes?.isTechNews || false,
                isAnnouncement: doc.attributes?.isAnnouncement || false,
                isDigest: doc.attributes?.isDigest || false,
                wordCount: doc.attributes?.wordCount || 0
            },
            url: doc.url || '#',
            tag: {
                type: tagType,
                color: tagColor
            }
        };
    }

    // Обработка XML контента
    parseXmlContent(xmlContent) {
        try {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');
            
            // Извлечение изображений
            const images = xmlDoc.getElementsByTagName('img');
            let imagesHtml = '';
            
            for (let img of images) {
                const src = img.getAttribute('src');
                if (src) {
                    imagesHtml += `<img src="${src}" alt="Изображение" class="document-image" />`;
                }
            }
            
            // Извлечение текста
            const sentences = xmlDoc.getElementsByTagName('sentence');
            let textContent = '';
            
            for (let sentence of sentences) {
                if (sentence.textContent) {
                    textContent += `<p>${sentence.textContent.trim()}</p>`;
                }
            }
            
            return imagesHtml + textContent;
            
        } catch (error) {
            console.error('Ошибка парсинга XML:', error);
            return '<p>Не удалось загрузить контент документа</p>';
        }
    }

    // Создание мок данных для тестирования
    createMockDocuments(count = 2) {
        const mockData = [];
        
        const titles = [
            'Скиллфактори - лучшая онлайн-школа для будущих айтишников',
            'Работа в Data Science в 2022 году: тренды, навыки и обзор специализаций',
            'Новые технологии в образовании: как AI меняет подход к обучению',
            'Цифровая трансформация бизнеса в условиях современных вызовов'
        ];
        
        const sources = [
            'Комсомольская правда KP.RU',
            'VC.RU',
            'Хабр',
            'Forbes'
        ];
        
        const contents = [
            `SkillFactory — школа для всех, кто хочет изменить свою карьеру и жизнь. 
             С 2016 года обучение прошло 20 000+ человек из 40 стран с 4 континентов...`,
            `Data Scientist — это специалист, который работает с большими массами данных, 
             чтобы с их помощью решить задачи бизнеса...`,
            `Искусственный интеллект активно внедряется в образовательный процесс...`,
            `Российские компании активно инвестируют в цифровые технологии...`
        ];

        for (let i = 0; i < count; i++) {
            const imageNum = (i % 2) + 1;
            const isTechNews = i % 2 === 0;
            
            mockData.push({
                id: `mock_doc_${i + 1}`,
                issueDate: i % 2 === 0 ? '13.09.2021' : '15.10.2021',
                source: {
                    name: sources[i % sources.length]
                },
                title: {
                    text: titles[i % titles.length]
                },
                content: {
                    markup: `
                        <p>${contents[i % contents.length]}</p>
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
            });
        }
        
        return mockData;
    }
}

export const resultsService = new ResultsService();
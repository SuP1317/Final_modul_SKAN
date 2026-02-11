import axios from 'axios';

const API_BASE_URL = 'https://gateway.scan-interfax.ru';

class SearchService {
    constructor() {
        this.api = axios.create({
            baseURL: API_BASE_URL,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        // ИНТЕРСЕПТОР ДЛЯ ТОКЕНА - ИСПРАВЛЕНО!
        this.api.interceptors.request.use((config) => {
            // Берем токен из authToken (куда его сохраняет authService)
            const token = localStorage.getItem('authToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
                console.log('✅ Токен добавлен в запрос');
            } else {
                console.warn('⚠️ Токен отсутствует в localStorage');
            }
            return config;
        });

        // ИНТЕРСЕПТОР ДЛЯ ОШИБОК
        this.api.interceptors.response.use(
            response => response,
            error => {
                if (error.response?.status === 401) {
                    console.error('❌ Токен недействителен, очищаем...');
                    localStorage.removeItem('authToken');
                    localStorage.removeItem('tokenExpire');
                    localStorage.removeItem('isAuthenticated');
                    localStorage.removeItem('user');
                    
                    // Перенаправляем на страницу входа
                    window.location.href = '/auth?form=login';
                }
                return Promise.reject(error);
            }
        );
    }

    // Получение гистограмм
    async getHistograms(requestData) {
        try {
            console.log('📊 Запрос гистограмм...');
            const response = await this.api.post('/api/v1/objectsearch/histograms', requestData);
            console.log('✅ Гистограммы получены');
            return { success: true, data: response.data };
        } catch (error) {
            console.error('❌ Ошибка получения гистограмм:', error.response?.data || error.message);
            return { 
                success: false, 
                error: error.response?.data?.message || error.message,
                status: error.response?.status 
            };
        }
    }

    // Получение списка документов
    async getDocumentsList(requestData) {
        try {
            console.log('📑 Запрос списка документов...');
            const response = await this.api.post('/api/v1/objectsearch', requestData);
            console.log('✅ Список документов получен');
            return { success: true, data: response.data };
        } catch (error) {
            console.error('❌ Ошибка получения списка документов:', error.response?.data || error.message);
            return { 
                success: false, 
                error: error.response?.data?.message || error.message,
                status: error.response?.status 
            };
        }
    }

    // Получение содержимого документов по ID
    async getDocumentContent(ids) {
        try {
            console.log(`📄 Запрос содержимого ${ids.length} документов...`);
            const response = await this.api.post('/api/v1/documents', { ids });
            console.log('✅ Содержимое документов получено');
            return { success: true, data: response.data };
        } catch (error) {
            console.error('❌ Ошибка получения документов:', error.response?.data || error.message);
            return { 
                success: false, 
                error: error.response?.data?.message || error.message 
            };
        }
    }
}

export const searchService = new SearchService();
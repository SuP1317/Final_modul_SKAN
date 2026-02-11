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

        // Интерсептор для добавления токена
        this.api.interceptors.request.use((config) => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
    }

    // Получение гистограмм
    async getHistograms(requestData) {
        try {
            const response = await this.api.post('/api/v1/objectsearch/histograms', requestData);
            return { success: true, data: response.data };
        } catch (error) {
            console.error('Ошибка получения гистограмм:', error.response || error);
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
            const response = await this.api.post('/api/v1/objectsearch', requestData);
            return { success: true, data: response.data };
        } catch (error) {
            console.error('Ошибка получения списка документов:', error.response || error);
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
            const response = await this.api.post('/api/v1/documents', { ids });
            return { success: true, data: response.data };
        } catch (error) {
            console.error('Ошибка получения документов:', error.response || error);
            return { 
                success: false, 
                error: error.response?.data?.message || error.message 
            };
        }
    }

    // Авторизация
    async login(credentials) {
        try {
            const response = await this.api.post('/api/v1/account/login', credentials);
            if (response.data.accessToken) {
                localStorage.setItem('accessToken', response.data.accessToken);
            }
            return { success: true, data: response.data };
        } catch (error) {
            console.error('Ошибка авторизации:', error.response || error);
            return { 
                success: false, 
                error: error.response?.data?.message || 'Ошибка авторизации' 
            };
        }
    }

    // Информация о пользователе
    async getUserInfo() {
        try {
            const response = await this.api.get('/api/v1/account/info');
            return { success: true, data: response.data };
        } catch (error) {
            console.error('Ошибка получения информации о пользователе:', error.response || error);
            return { 
                success: false, 
                error: error.response?.data?.message || error.message 
            };
        }
    }
}

export const searchService = new SearchService();
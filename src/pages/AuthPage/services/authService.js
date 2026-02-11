// Базовый URL API
const API_BASE_URL = 'https://gateway.scan-interfax.ru/api/v1';
// Альтернативный URL на случай проблем с основным
const API_FALLBACK_URL = 'https://backup.scan-interfax.ru/api/v1';

/**
 * Сервис для работы с авторизацией через API СКАН
 */
class AuthService {
    constructor() {
        this.currentApiUrl = API_BASE_URL;
        this.requestTimeout = 10000; // 10 секунд
    }

    /**
     * Универсальный метод для выполнения запросов к API
     */
    async _makeRequest(endpoint, options = {}) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout);

        const defaultHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };

        try {
            const response = await fetch(`${this.currentApiUrl}${endpoint}`, {
                ...options,
                headers: { ...defaultHeaders, ...options.headers },
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            
            if (!response.ok) {
                let errorMessage = `HTTP ${response.status}`;
                
                try {
                    const errorData = await response.json();
                    
                  
                    if (errorData.message) {
                        errorMessage = errorData.message;
                    } else if (errorData.error) {
                        errorMessage = errorData.error;
                    }
                    
                   
                    if (response.status === 401) {
                        errorMessage = 'Неверный логин или пароль';
                    } else if (response.status === 403) {
                        errorMessage = 'Доступ запрещен';
                    } else if (response.status === 429) {
                        errorMessage = 'Слишком много запросов. Попробуйте позже';
                    } else if (response.status >= 500) {
                        errorMessage = 'Внутренняя ошибка сервера';
                    }
                    
                    throw new Error(errorMessage, { 
                        cause: { 
                            status: response.status,
                            data: errorData 
                        } 
                    });
                } catch (parseError) {
                    // Если не удалось распарсить JSON ошибки
                    if (response.status === 401) {
                        errorMessage = 'Неверный логин или пароль';
                    }
                    throw new Error(errorMessage);
                }
            }

            // Успешный ответ
            return await response.json();

        } catch (error) {
            clearTimeout(timeoutId);
            
            // Обработка специфичных ошибок
            if (error.name === 'AbortError') {
                throw new Error('Превышено время ожидания ответа от сервера');
            }
            
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                // Пробуем переключиться на резервный сервер
                if (this.currentApiUrl === API_BASE_URL) {
                    this.currentApiUrl = API_FALLBACK_URL;
                    console.warn('Переключение на резервный сервер API');
                    // Рекурсивный вызов с тем же endpoint
                    return this._makeRequest(endpoint, options);
                }
                throw new Error('Не удалось подключиться к серверу. Проверьте интернет-соединение');
            }
            
            throw error;
        }
    }

    /**
     * Вход пользователя
     * @param {Object} credentials - Данные для входа
     * @param {string} credentials.login - Логин или email
     * @param {string} credentials.password - Пароль
     */
    async login(credentials) {
        try {
            console.log('Отправка запроса на авторизацию...', { 
                login: credentials.login,
                timestamp: new Date().toISOString() 
            });

            const data = await this._makeRequest('/account/login', {
                method: 'POST',
                body: JSON.stringify({
                    login: credentials.login.trim(),
                    password: credentials.password
                })
            });

            console.log('Успешная авторизация', { 
                hasToken: !!data.accessToken,
                expire: data.expire 
            });

            // Сохраняем данные в localStorage
            if (data.accessToken && data.expire) {
                this._saveAuthData(data.accessToken, data.expire);
                return {
                    success: true,
                    token: data.accessToken,
                    expire: data.expire,
                    message: 'Авторизация успешна'
                };
            } else {
                throw new Error('Некорректный ответ от сервера');
            }

        } catch (error) {
            console.error('Ошибка авторизации:', error);
            
            // Улучшенная обработка ошибок для пользователя
            let userMessage = error.message;
            
            if (error.message.includes('Неверный логин или пароль')) {
                userMessage = 'Неверный логин или пароль. Проверьте введенные данные';
            } else if (error.message.includes('сеть') || error.message.includes('интернет')) {
                userMessage = 'Проблемы с подключением. Проверьте интернет-соединение';
            } else if (error.message.includes('время ожидания')) {
                userMessage = 'Сервер не отвечает. Попробуйте позже';
            }
            
            return {
                success: false,
                error: userMessage,
                originalError: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Получение информации о пользователе
     * @param {string} token 
     */
    async getUserInfo(token) {
        try {
            console.log('Получение информации о пользователе...');

            const data = await this._makeRequest('/account/info', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            console.log('Информация о пользователе получена', {
                companyLimit: data.eventFiltersInfo?.companyLimit,
                usedCompanyCount: data.eventFiltersInfo?.usedCompanyCount
            });

            return {
                success: true,
                data: {
                    companyLimit: data.eventFiltersInfo?.companyLimit || 0,
                    usedCompanyCount: data.eventFiltersInfo?.usedCompanyCount || 0,
                    fullInfo: data
                }
            };

        } catch (error) {
            console.error('Ошибка получения информации о пользователе:', error);
            
            // Даже если не удалось получить инфо, пользователь авторизован
            return {
                success: false,
                error: error.message,
                data: {
                    companyLimit: 0,
                    usedCompanyCount: 0,
                    fullInfo: null
                }
            };
        }
    }

    /**
     * Выход пользователя
     */
    async logout() {
        try {
            // Если нужно отправлять запрос на сервер для выхода
            // const token = localStorage.getItem('authToken');
            // if (token) {
            //     await this._makeRequest('/account/logout', {
            //         method: 'POST',
            //         headers: {
            //             'Authorization': `Bearer ${token}`
            //         }
            //     });
            // }
            
            this._clearAuthData();
            return { success: true, message: 'Выход выполнен' };
            
        } catch (error) {
            console.error('Ошибка при выходе:', error);
            // Все равно очищаем локальные данные
            this._clearAuthData();
            return { success: true, message: 'Выход выполнен (с ошибкой сервера)' };
        }
    }

    /**
     * Проверка валидности токена
     */
    async validateToken(token) {
        if (!token) return { isValid: false, reason: 'Токен отсутствует' };
        
        try {
            // Проверяем срок действия токена
            const expire = localStorage.getItem('tokenExpire');
            if (expire) {
                const expireDate = new Date(expire);
                const now = new Date();
                
                if (now >= expireDate) {
                    return { isValid: false, reason: 'Токен истек' };
                }
                
                // Токен скоро истечет (менее 5 минут)
                const fiveMinutes = 5 * 60 * 1000;
                if (expireDate - now < fiveMinutes) {
                    console.log('Токен скоро истечет, рекомендуется обновить');
                }
            }
            
            // Дополнительная проверка через API 
            const info = await this.getUserInfo(token);
            return { 
                isValid: info.success, 
                userInfo: info.data,
                message: info.success ? 'Токен действителен' : 'Токен недействителен'
            };
            
        } catch (error) {
            console.error('Ошибка проверки токена:', error);
            return { isValid: false, reason: 'Ошибка проверки', error: error.message };
        }
    }

    /**
     * Регистрация пользователя (заглушка, если API не предоставляет)
     */
    async register(userData) {
        try {
            console.log('Регистрация пользователя:', { 
                email: userData.email,
                phone: userData.phone 
            });

            // Имитация запроса к API
            await new Promise(resolve => setTimeout(resolve, 1500));

            

            return {
                success: true,
                message: 'Регистрация успешна. Теперь вы можете войти в систему.',
                mockData: {
                    id: 'mock_' + Date.now(),
                    email: userData.email,
                    phone: userData.phone,
                    registeredAt: new Date().toISOString()
                }
            };

        } catch (error) {
            console.error('Ошибка регистрации:', error);
            return {
                success: false,
                error: 'Ошибка регистрации. Попробуйте позже или используйте тестовые данные для входа.'
            };
        }
    }

    /**
     * Восстановление пароля
     */
    async resetPassword(email) {
        try {
            console.log('Восстановление пароля для:', email);

            // Имитация запроса к API
            await new Promise(resolve => setTimeout(resolve, 1000));

            return {
                success: true,
                message: 'Инструкции по восстановлению пароля отправлены на вашу почту',
                mockData: {
                    email: email,
                    resetRequestedAt: new Date().toISOString()
                }
            };

        } catch (error) {
            console.error('Ошибка восстановления пароля:', error);
            return {
                success: false,
                error: 'Не удалось отправить инструкции. Проверьте email и попробуйте позже.'
            };
        }
    }

    /**
     * Сохранение данных авторизации
     */
    _saveAuthData(token, expire) {
        try {
            localStorage.setItem('authToken', token);
            localStorage.setItem('tokenExpire', expire);
            localStorage.setItem('lastLogin', new Date().toISOString());
            
            // Дополнительная информация о сессии
            const sessionData = {
                token,
                expire,
                createdAt: new Date().toISOString(),
                userAgent: navigator.userAgent,
                platform: navigator.platform
            };
            
            localStorage.setItem('sessionData', JSON.stringify(sessionData));
            
        } catch (error) {
            console.error('Ошибка сохранения данных авторизации:', error);
            // Продолжаем работу даже при ошибке localStorage
        }
    }

    /**
     * Очистка данных авторизации
     */
    _clearAuthData() {
        try {
            const itemsToRemove = [
                'authToken',
                'tokenExpire',
                'userData',
                'sessionData',
                'lastLogin'
            ];
            
            itemsToRemove.forEach(item => localStorage.removeItem(item));
            
        } catch (error) {
            console.error('Ошибка очистки данных авторизации:', error);
        }
    }

    /**
     * Получение текущего токена
     */
    getCurrentToken() {
        return localStorage.getItem('authToken');
    }

    /**
     * Проверка авторизации
     */
    async isAuthenticated() {
        const token = this.getCurrentToken();
        if (!token) return false;
        
        const validation = await this.validateToken(token);
        return validation.isValid;
    }

    /**
     * Получение информации о сессии
     */
    getSessionInfo() {
        try {
            const token = localStorage.getItem('authToken');
            const expire = localStorage.getItem('tokenExpire');
            const userData = localStorage.getItem('userData');
            const sessionData = localStorage.getItem('sessionData');
            
            return {
                hasToken: !!token,
                tokenExpires: expire ? new Date(expire) : null,
                userData: userData ? JSON.parse(userData) : null,
                sessionData: sessionData ? JSON.parse(sessionData) : null,
                lastLogin: localStorage.getItem('lastLogin')
            };
        } catch (error) {
            console.error('Ошибка получения информации о сессии:', error);
            return null;
        }
    }
}

// Создаем и экспортируем экземпляр сервиса
export const authService = new AuthService();

// Экспортируем также класс для тестирования
export { AuthService };


export const authHelpers = {
    /**
     * Хук для проверки авторизации при монтировании компонента
     */
    useCheckAuth: async () => {
        const token = localStorage.getItem('authToken');
        if (!token) return { isAuthenticated: false };
        
        try {
            const service = new AuthService();
            const validation = await service.validateToken(token);
            
            if (validation.isValid) {
                const userInfo = await service.getUserInfo(token);
                return {
                    isAuthenticated: true,
                    userInfo: userInfo.data,
                    token
                };
            }
            
            service._clearAuthData();
            return { isAuthenticated: false };
            
        } catch (error) {
            console.error('Ошибка проверки авторизации:', error);
            return { isAuthenticated: false };
        }
    },
    
    /**
     * Форматирование даты истечения токена
     */
    formatTokenExpire: (expireString) => {
        if (!expireString) return 'Неизвестно';
        
        try {
            const expireDate = new Date(expireString);
            const now = new Date();
            const diffMs = expireDate - now;
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            
            if (diffHours > 0) {
                return `Истекает через ${diffHours} ч ${diffMinutes} мин`;
            } else if (diffMinutes > 0) {
                return `Истекает через ${diffMinutes} мин`;
            } else {
                return 'Истек';
            }
        } catch (error) {
            return 'Ошибка формата даты';
        }
    }
};
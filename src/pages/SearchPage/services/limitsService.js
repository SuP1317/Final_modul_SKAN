const API_BASE_URL = 'https://gateway.scan-interfax.ru/api/v1';

class LimitsService {
    // Получение информации о лимитах
    async getLimits() {
        try {
            const token = localStorage.getItem('authToken');
            
            if (!token) {
                throw new Error('Токен авторизации не найден');
            }

            const response = await fetch(`${API_BASE_URL}/account/info`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            
            return {
                success: true,
                data: {
                    usedCompanyCount: data.eventFiltersInfo?.usedCompanyCount || 0,
                    companyLimit: data.eventFiltersInfo?.companyLimit || 0
                }
            };

        } catch (error) {
            console.error('Ошибка получения лимитов:', error);
            
            // Возвращаем моковые данные в случае ошибки
            return {
                success: false,
                data: {
                    usedCompanyCount: 34,
                    companyLimit: 100
                },
                error: error.message
            };
        }
    }

    // Обновление лимитов
    async updateLimits() {
        return await this.getLimits();
    }
}

export const limitsService = new LimitsService();
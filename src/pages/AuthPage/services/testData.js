export const testCredentials = {
    valid: [
        {
            login: 'sf_student1',
            password: '4i2385j',
            description: 'Тестовый аккаунт студента'
        },
        {
            login: 'test@example.com',
            password: 'password123',
            description: 'Демо-аккаунт'
        }
    ],
    
    invalid: [
        {
            login: 'wrong@example.com',
            password: 'wrongpassword',
            description: 'Неверные данные'
        },
        {
            login: '',
            password: 'password123',
            description: 'Пустой логин'
        },
        {
            login: 'test@example.com',
            password: '',
            description: 'Пустой пароль'
        }
    ]
};

export const mockApiResponses = {
    success: {
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        expire: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    },
    
    error: {
        401: {
            message: 'Неверный логин или пароль'
        },
        500: {
            message: 'Внутренняя ошибка сервера'
        }
    }
};
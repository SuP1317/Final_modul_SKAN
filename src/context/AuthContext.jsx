import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../pages/AuthPage/services/authService';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // База данных пользователей
    const validUsers = [
        { login: 'sf_student1', password: '4i2385j' },
        { login: 'sf_student10', password: 'KHKfTXb' },
        { login: 'sf_student3', password: '6z9ZFRs' }
    ];

    // Проверка авторизации при загрузке
    useEffect(() => {
        const checkAuth = async () => {
            const authStatus = localStorage.getItem('isAuthenticated');
            const savedUser = localStorage.getItem('user');
            
            if (authStatus === 'true' && savedUser) {
                try {
                    const userData = JSON.parse(savedUser);
                    setIsAuthenticated(true);
                    setUser(userData);
                } catch (error) {
                    console.error('Ошибка парсинга user:', error);
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (formData) => {
        // Проверяем локальных пользователей
        const localUser = validUsers.find(
            user => user.login === formData.login && user.password === formData.password
        );

        if (localUser) {
            // Пытаемся получить реальный токен через API
            try {
                const result = await authService.login({
                    login: formData.login,
                    password: formData.password
                });
                
                if (result.success) {
                    console.log('✅ Токен успешно получен от API');
                }
            } catch (error) {
                console.warn('⚠️ API авторизация не работает');
            }

            // ✅ СОХРАНЯЕМ ЛОГИН ПОЛЬЗОВАТЕЛЯ!
            const userData = { 
                login: localUser.login,
                name: localUser.login // Сохраняем имя для отображения
            };
            
            setIsAuthenticated(true);
            setUser(userData);
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('user', JSON.stringify(userData));
            
            return { success: true };
        } else {
            const userExists = validUsers.some(user => user.login === formData.login);
            
            if (!userExists) {
                return { success: false, error: 'Неправильный логин' };
            } else {
                return { success: false, error: 'Неправильный пароль' };
            }
        }
    };

    const logout = () => {
        authService.logout();
        setIsAuthenticated(false);
        setUser(null);
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('user');
    };

    const value = {
        isAuthenticated,
        user, // ✅ ТЕПЕРЬ user = { login: 'sf_student1', name: 'sf_student1' }
        login,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
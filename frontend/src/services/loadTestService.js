import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export const loadTestService = {
  async fetchItems(limit = 10, offset = 0) {
    try {
      const response = await apiClient.get('/items', {
        params: {
          limit,
          offset,
        },
      });
      return response.data;
    } catch (error) {
      if (error.response) {
        // Сервер ответил с кодом ошибки
        throw new Error(
          `Ошибка ${error.response.status}: ${error.response.statusText}`
        );
      } else if (error.request) {
        // Запрос был отправлен, но ответа не получено
        throw new Error('Нет ответа от сервера. Проверьте, запущен ли API.');
      } else {
        // Ошибка при настройке запроса
        throw new Error(`Ошибка запроса: ${error.message}`);
      }
    }
  },
};


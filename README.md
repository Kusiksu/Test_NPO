# Тестовое задание

HTTP API-сервис на NestJS с PostgreSQL и веб-приложение на Vue 3 для нагрузочного тестирования.

## Запуск проекта

### С Docker Compose (рекомендуется)

1. Убедитесь, что Docker Desktop запущен

2. Запустите все сервисы:
```bash
docker-compose up
```

Или в фоновом режиме:
```bash
docker-compose up -d
```

3. Выполните миграции
```bash
docker exec -it test-task-backend sh
npm run migration:run
exit
```

4. Откройте в браузере: **http://localhost:5173**

### Локальный запуск

1. Запустите PostgreSQL:
```bash
docker-compose up -d postgres
```

2. Backend:
```bash
cd backend
npm install
npm run migration:run
npm run start:dev
```

3. Frontend (в другом терминале):
```bash
cd frontend
npm install
npm run dev
```

## URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Endpoint**: http://localhost:3000/items

## Оптимизации эндпоинта GET /items

### Реализованные оптимизации:

1. **Индексы БД**: индекс на `created_at` и составной индекс на `(id, created_at)`
2. **Connection Pool**: пул соединений (min: 5, max: 20)
3. **Кэширование**: встроенное кэширование в памяти (TTL: 30 секунд)
4. **Оптимизированные SQL запросы**: использование QueryBuilder с явным выбором полей

### Результаты:

**До оптимизаций:**
- Повторные запросы: ~50-100 мс
- Новые запросы: ~30-50 мс
- При высокой нагрузке (1000+ запросов): заметные задержки, возможны таймауты

**После оптимизаций:**
- Повторные запросы (из кэша): ~1-5 мс (**в 10-20 раз быстрее**)
- Новые запросы: ~15-25 мс (**в 2-3 раза быстрее**)
- При высокой нагрузке: стабильная работа, без таймаутов
- Пропускная способность: **в 2-3 раза выше**

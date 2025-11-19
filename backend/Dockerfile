FROM node:18-alpine

WORKDIR /app

# Копируем только файлы зависимостей для кэширования слоев
COPY package*.json ./
COPY tsconfig.json ./
COPY nest-cli.json ./

# Устанавливаем зависимости
RUN npm install

# Копируем исходный код
COPY src ./src

EXPOSE 3000

# В dev режиме через docker-compose будет использоваться start:dev
# Для production: CMD ["npm", "run", "build", "&&", "npm", "run", "start:prod"]
CMD ["npm", "run", "start:dev"]


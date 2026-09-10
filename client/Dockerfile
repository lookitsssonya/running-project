# ============ Stage 1: Build React ============
FROM node:20-alpine AS build

WORKDIR /app

# Зависимости
COPY package*.json ./
RUN npm ci --no-audit --no-fund

# Исходники
COPY . .

# Аргумент сборки (URL бэкенда)
ARG REACT_APP_API_URL=http://localhost:8080
ENV REACT_APP_API_URL=$REACT_APP_API_URL

# Сборка production-версии
RUN npm run build

# ============ Stage 2: Nginx ============
FROM nginx:alpine

# Убираем дефолтный конфиг
RUN rm /etc/nginx/conf.d/default.conf

# Наш конфиг
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Копируем собранную статику
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
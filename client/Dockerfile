# 1. Aşama: Build (Derleme) - Node.js 22 LTS kullanıyoruz
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# 2. Aşama: Serve (Yayınlama)
FROM nginx:alpine

# SPA (Single Page Application) destekli özel NGINX ayarımızı içeri alıyoruz
COPY ./nginx/default.conf /etc/nginx/conf.d/default.conf

# İlk aşamada üretilen HTML/JS/CSS dosyalarını NGINX'in yayın klasörüne aktarıyoruz
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
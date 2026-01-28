# Giai đoạn 1: Build React
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Giai đoạn 2: Dùng Nginx để chạy web
FROM nginx:alpine
# Copy code đã build vào thư mục của Nginx
COPY --from=build /app/dist /usr/share/nginx/html
# Cấu hình cổng 8080 (mặc định của Cloud Run)
EXPOSE 8080
# Sửa lại cấu hình Nginx để lắng nghe cổng 8080 thay vì 80
RUN sed -i 's/listen       80;/listen       8080;/g' /etc/nginx/conf.d/default.conf
CMD ["nginx", "-g", "daemon off;"]
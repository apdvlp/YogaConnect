# Multi-stage production Dockerfile for React Admin Frontend on Google Cloud Run
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Configure Live Cloud Run Backend API URL
ENV VITE_API_BASE_URL=https://yogaconnect-api-840510906140.asia-south1.run.app/api

RUN npm run build

# Stage 2: Serve React Static Dist using lightweight Nginx
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Cloud Run port
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]

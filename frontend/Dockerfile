# Multi-stage production Dockerfile for React Frontend on Google Cloud Run
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Configure Live Cloud Run Backend API URL and Razorpay Key
ENV VITE_API_BASE_URL=https://yogaconnect-api-840510906140.asia-south1.run.app/api
ENV VITE_RAZORPAY_KEY_ID=rzp_test_TLek8cbBEt5xJD

RUN npm run build

# Stage 2: Serve React Static Dist using lightweight Nginx
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Google Cloud Run listens on port 8080 by default
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]

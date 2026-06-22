# =========================
# BUILD STAGE
# =========================
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build


# =========================
# NGINX STAGE
# =========================
FROM nginx:alpine

# remove site padrão do nginx
RUN rm -rf /usr/share/nginx/html/*

# copia o build do Vite
COPY --from=builder /app/build /usr/share/nginx/html

# copia configuração do nginx (IMPORTANTE)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
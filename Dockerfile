# Argument dynamique pour tester plusieurs versions dans Jenkins (ex: 18 et 20)
ARG RUNTIME_VERSION=20

# --- STAGE 1 : Builder (Compilation avec Node) ---
FROM node:${RUNTIME_VERSION}-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run lint && npm run build

# --- STAGE 2 : Production (Serveur léger Nginx) ---
FROM nginx:alpine
# Copie uniquement le dossier compilé 'dist' depuis le Stage 1
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
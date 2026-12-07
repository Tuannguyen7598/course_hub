# syntax=docker/dockerfile:1

# ---------- Base: cài dependencies + Prisma Client ----------
FROM node:22-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY prisma ./prisma
RUN npx prisma generate

# ---------- API (Express + Prisma) — dùng chung cho service migrate ----------
FROM base AS api
COPY . .
RUN chmod +x docker/migrate.sh
ENV NODE_ENV=production
EXPOSE 4000
CMD ["npx", "tsx", "server/index.ts"]

# ---------- Build frontend ----------
FROM base AS web-build
ARG VITE_API_URL=http://localhost:4000
ENV VITE_API_URL=${VITE_API_URL}
COPY . .
RUN npm run build

# ---------- Serve frontend bằng Nginx ----------
FROM nginx:1.27-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-build /app/dist /usr/share/nginx/html
EXPOSE 80

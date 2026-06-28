# syntax=docker/dockerfile:1

# --- Build stage: compile the Vite app ---
FROM node:22-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci || npm install

COPY . .

# Vite inlines VITE_* at build time, so they must arrive as build args.
# Set these as Railway service variables on the frontend service.
ARG VITE_API_BASE_URL=""
ARG VITE_GA_ID=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_GA_ID=$VITE_GA_ID

RUN npm run build

# --- Runtime stage: serve the static build with Caddy ---
FROM caddy:2-alpine AS runtime
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
# Railway injects $PORT; the Caddyfile binds to it.

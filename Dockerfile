# Web build of the Expo app in expo/, served by nginx.

# 1. Build on Node (Expo CLI and Metro run on Node). bun 1.5 only installs
#    packages, because expo/bun.lock (lockfile version 3) needs bun 1.5.
FROM node:24-bookworm-slim AS build
RUN npm install -g bun@1.5.0
WORKDIR /app
COPY expo/package.json expo/bun.lock ./
RUN bun install --frozen-lockfile
COPY expo/ ./
ENV NODE_ENV=production \
    EXPO_NO_TELEMETRY=1 \
    CI=1
RUN npx expo export --platform web --output-dir dist

# 2. Serve: static files with a single-page-app fallback.
FROM nginx:1.29-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1

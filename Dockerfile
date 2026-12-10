# Production image for Railway: builds the Angular app and serves it with Caddy.
# Caddy also forwards /api and /uploads to Strapi (STRAPI_URL), so the site and
# the API share one origin: no CORS setup, and the backend URL can change
# without rebuilding the front.

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx ng build --configuration production

FROM caddy:2.8-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist/altiba-front/browser /srv

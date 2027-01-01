FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY packages/core/package.json packages/core/
RUN npm ci
# Firebase VITE_* values are read from apps/web/.env.local at build time.
COPY . .
# Fail instead of silently shipping local demo mode or emulator settings.
RUN f=apps/web/.env.local; \
    [ -f "$f" ] || { echo "ERROR: $f is missing (see .env.example)"; exit 1; }; \
    for k in API_KEY AUTH_DOMAIN PROJECT_ID APP_ID; do \
      grep -Eq "^VITE_FIREBASE_$k=[^[:space:]]" "$f" || { echo "ERROR: VITE_FIREBASE_$k is not set in $f"; exit 1; }; \
    done; \
    ! grep -Eq "^VITE_USE_FIREBASE_EMULATOR=[\"']?true" "$f" || { echo "ERROR: emulator mode is on in $f"; exit 1; }
ENV NODE_OPTIONS=--max-old-space-size=768
RUN npm run build --workspace=@linguaflow/web -- --base=/apps/linguaflow/

FROM nginx:alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html/apps/linguaflow

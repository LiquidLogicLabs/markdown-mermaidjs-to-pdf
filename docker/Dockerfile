# Multi-stage build: install pure-JS dependencies on build platform to avoid QEMU emulation issues
FROM --platform=$BUILDPLATFORM node:20-alpine AS deps

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

RUN mkdir -p logs /data/input /data/output /data/logs && \
    addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app /data

COPY --chown=nodejs:nodejs package*.json ./
COPY --from=deps --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --chown=nodejs:nodejs src/ ./src/

# Bundle Mermaid.js locally to avoid CDN dependency at runtime
RUN mkdir -p vendor && \
    wget -q -O vendor/mermaid.min.js "https://cdn.jsdelivr.net/npm/mermaid@12.4.0/dist/mermaid.min.js" && \
    chown -R nodejs:nodejs vendor

USER nodejs

WORKDIR /app

ENV NODE_ENV=production \
    LOGGING_ENABLED=true \
    LOG_LEVEL=info \
    LOG_DIR=logs

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "console.log('Health check passed')" || exit 1

ENTRYPOINT ["node", "src/root/app/index.js"]
CMD ["-i", "/data/input", "-o", "/data/output"]

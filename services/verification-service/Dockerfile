# ---- deps ----
FROM node:20-alpine AS deps
WORKDIR /app

COPY package*.json ./
COPY shared/package.json shared/package.json
COPY services/verification-service/package.json services/verification-service/package.json

RUN npm ci --workspaces

# ---- build ----
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app /app

COPY shared ./shared
COPY services/verification-service ./services/verification-service

RUN npm run -w @kube/shared build
RUN npm run -w verification-service build

# ---- runtime ----
FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=10000

COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/services/verification-service/dist /app/dist
COPY services/verification-service/package.json /app/package.json

RUN mkdir -p /app/data
VOLUME ["/app/data"]

EXPOSE 10000
CMD ["node", "dist/index.js"]
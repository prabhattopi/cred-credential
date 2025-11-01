# ---- deps: install all workspaces (root context) ----
FROM node:20-alpine AS deps
WORKDIR /app

# Copy only package manifests to leverage Docker layer caching
COPY package*.json ./
COPY shared/package.json shared/package.json
COPY services/issuance-service/package.json services/issuance-service/package.json

# Install all workspace deps (ensures @kube/shared is linked)
RUN npm ci --workspaces

# ---- build: compile shared + service ----
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app /app

# Copy actual sources
COPY shared ./shared
COPY services/issuance-service ./services/issuance-service

# Build shared and the service
RUN npm run -w @kube/shared build
RUN npm run -w issuance-service build

# ---- runtime ----
FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=10000

# Copy only what's needed to run
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/services/issuance-service/dist /app/dist
COPY services/issuance-service/package.json /app/package.json

# data dir for SQLite
RUN mkdir -p /app/data
VOLUME ["/app/data"]

EXPOSE 10000
CMD ["node", "dist/index.js"]
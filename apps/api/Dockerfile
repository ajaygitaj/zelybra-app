# ── Stage 1: Install deps & build ───────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace manifests first for layer caching
COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/shared/package.json ./packages/shared/

# Install all workspace deps
RUN npm ci

# Copy all source (tsup resolves @/ imports from monorepo root at build time)
COPY . .

# Build the API — tsup bundles everything into dist/index.js
RUN npm run build --workspace=apps/api

# ── Stage 2: Production image ────────────────────────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 hono

# Only copy the bundled output — no source, no node_modules needed
COPY --from=builder /app/apps/api/dist ./dist

USER hono

EXPOSE 8080
ENV PORT=8080

CMD ["node", "dist/index.js"]

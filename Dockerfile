# ---- Base ----
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache curl

# ---- Dependencies ----
FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci

# ---- Builder ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build Next.js app
RUN npm run build 2>/dev/null || true
# Compile server separately
RUN npx tsc --project tsconfig.server.json 2>/dev/null || true

# ---- Runner ----
FROM base AS runner
ENV NODE_ENV=production

WORKDIR /app

# Copy necessary files
COPY --from=builder /app/public* ./public/
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.js ./next.config.js
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts
COPY --from=builder /app/tsconfig.server.json ./tsconfig.server.json

EXPOSE 3000

ENV PORT=3000
ENV NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302

# Use ts-node for development compatibility; for prod use compiled dist/server.js
CMD ["npx", "ts-node", "--project", "tsconfig.server.json", "server.ts"]

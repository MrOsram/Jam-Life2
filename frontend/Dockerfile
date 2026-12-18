FROM node:20-alpine AS builder

WORKDIR /app

# Next.js serializes rewrites into the production build, so the backend
# destination must be available at build time (not only in the runtime env).
# Compose uses the service DNS name `backend` on the shared network.
ARG API_INTERNAL_URL=http://backend:8000
ENV API_INTERNAL_URL=${API_INTERNAL_URL}

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy source code
COPY . .

# Build Next.js application
RUN npm run build

# Production stage
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV production

# Create non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy package files and install production dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy built Next.js application
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/next.config.mjs ./next.config.mjs

# Copy public assets from builder stage
COPY --from=builder /app/public ./public

# Set correct permissions
RUN chown -R appuser:appgroup /app

USER appuser

# Expose the port
EXPOSE 3000

# Start the application
CMD ["npm", "start"]
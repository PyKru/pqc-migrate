FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3457
COPY --from=build /app/package.json ./
COPY --from=build /app/package-lock.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/core ./core
COPY --from=build /app/migration ./migration
COPY --from=build /app/infrastructure ./infrastructure
COPY --from=build /app/engines ./engines
COPY --from=build /app/examples ./examples
COPY --from=build /app/cli ./cli
COPY --from=build /app/next.config.ts ./
RUN mkdir -p /var/pqc/audit /var/pqc/checkpoints
VOLUME ["/var/pqc/audit", "/var/pqc/checkpoints"]
EXPOSE 3457
CMD ["npm", "run", "start"]

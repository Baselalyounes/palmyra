FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install -g pnpm && pnpm install --frozen-lockfile || true
RUN pnpm build || true
CMD ["node", "dist/main.js"]

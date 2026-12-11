FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# tsx (executor de TypeScript) roda a API em produção, por isso as devDependencies são instaladas.
COPY package.json package-lock.json ./
RUN npm ci && npm cache clean --force

COPY tsconfig.json ./
COPY src ./src

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD wget -qO- http://127.0.0.1:4000/health || exit 1

CMD ["npx", "tsx", "src/index.ts"]

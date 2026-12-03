FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json drizzle.config.ts ./
COPY drizzle ./drizzle
COPY src ./src

RUN npm run build

EXPOSE 4000

CMD ["sh", "-c", "npm run db:migrate && npm start"]

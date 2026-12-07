# Canvas — production image
# SQLite lives on a mounted volume so projects survive container restarts.
FROM node:22-alpine

WORKDIR /app
RUN apk add --no-cache openssl && mkdir -p /data

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx prisma generate && npm run build

ENV NODE_ENV=production \
    PORT=3001 \
    DATABASE_URL=file:/data/canvas.db

EXPOSE 3001

# Create/upgrade tables on boot, then serve dist/ + API from one process.
CMD ["sh", "-c", "npx prisma db push --skip-generate && node server/index.mjs"]

FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY "frontend flood guard/package*.json" "./frontend flood guard/"
RUN npm --prefix "frontend flood guard" ci

COPY . .
RUN npm --prefix "frontend flood guard" run build

ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000

CMD ["node", "backend flood guard/index.js"]

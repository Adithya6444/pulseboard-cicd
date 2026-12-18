FROM node:20-alpine

ARG APP_VERSION=1.0.0
ARG BUILD_NUMBER=0

ENV NODE_ENV=production \
    APP_VERSION=${APP_VERSION} \
    BUILD_NUMBER=${BUILD_NUMBER} \
    PORT=3000

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
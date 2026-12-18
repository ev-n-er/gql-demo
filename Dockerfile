FROM node:alpine AS base

COPY . .

FROM base AS migrate

CMD ["npm", "run", "migrate"]

FROM base AS dev

RUN apk update && apk add --no-cache bash


CMD ["npm", "run", "start:dev"]

FROM base AS prod

CMD ["sh", "-c", "npm run build && npm start"]



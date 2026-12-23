FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ENV NUXT_BUILD=true
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

COPY --from=build /app/.output ./.output
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/database ./database
COPY --from=build /app/scripts ./scripts

RUN mkdir -p /app/storage/uploads /app/backups

EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]

FROM node:24-alpine
WORKDIR /app
COPY server.mjs .
COPY vendor/ vendor/
USER node
CMD ["node", "server.mjs"]

# The online game: the server and the files it serves. There is nothing to install or build.
FROM node:26-slim
WORKDIR /app
COPY package.json ./
COPY server ./server
COPY plugin/lib ./plugin/lib
COPY shared ./shared
COPY client ./client
COPY assets/sprites ./assets/sprites
ENV NODE_ENV=production PORT=8080 SAVE=/data/battle.db
EXPOSE 8080
# A Fly volume belongs to root. Hand it to the node user, then run as that user.
CMD ["sh", "-c", "chown -R node:node /data && exec setpriv --reuid=node --regid=node --init-groups node server/server.js"]

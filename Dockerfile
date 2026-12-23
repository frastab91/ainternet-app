FROM node:26-bookworm-slim
WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node apps ./apps
COPY --chown=node:node features ./features
COPY --chown=node:node services ./services
COPY --chown=node:node workers ./workers
COPY --chown=node:node governance ./governance
COPY --chown=node:node docs ./docs
COPY --chown=node:node public-data ./public-data
COPY --chown=node:node llms.txt AGENTS.md LICENSE ./
RUN mkdir -p /data /backups && chown node:node /data /backups && chmod 700 /data /backups
USER node
ENV PORT=8000
EXPOSE 8000
CMD ["node", "services/server.js"]

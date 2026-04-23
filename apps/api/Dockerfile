FROM node:20-alpine

WORKDIR /app

# Copy monorepo manifests first for layer caching
COPY package.json package-lock.json ./
COPY packages/core/package.json ./packages/core/
COPY apps/api/package.json ./apps/api/

RUN npm install --workspace=@tailor/core --workspace=@tailor/api

# Copy source
COPY tsconfig.base.json ./
COPY packages/core ./packages/core
COPY apps/api ./apps/api

# Copy runtime data (profile, prompts, templates)
# outputs/, tracker.json, offers/ are mounted as volumes at runtime
COPY prompts ./prompts
COPY templates ./templates
COPY profile ./profile

EXPOSE 3001

CMD ["node", "--import", "tsx/esm", "apps/api/src/server.ts"]

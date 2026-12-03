FROM oven/bun:1 AS builder

WORKDIR /app

COPY ./frontend/package.json ./frontend/bun.lock* ./
RUN bun install --frozen-lockfile

COPY ./frontend .

ARG PUBLIC_BACKEND_URL=http://localhost:4001
ARG PUBLIC_BACKEND_WS=ws://localhost:4001
ARG PORT
ENV PORT=$PORT

RUN touch .env
RUN echo PUBLIC_BACKEND_URL=${PUBLIC_BACKEND_URL} > .env
RUN echo PUBLIC_BACKEND_WS=${PUBLIC_BACKEND_WS} >> .env

RUN bun run build --port ${PORT}


EXPOSE $PORT
ENV HOST=0.0.0.0

CMD ["bun", "run", "./dist/server/entry.mjs"]

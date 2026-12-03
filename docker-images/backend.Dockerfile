FROM ghcr.io/astral-sh/uv:alpine

COPY ./backend /app

ENV UV_NO_DEV=1

WORKDIR /app

ARG PORT

RUN uv sync --locked

RUN echo PORT=${PORT} > .env

CMD ["uv", "run", "src/app.py"]

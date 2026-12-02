from typing import TYPE_CHECKING

import uvicorn
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware

from config import CONFIG
from connection import Connection
from connection_agents import Connection as VehicleConnection

if TYPE_CHECKING:
    from graph import Graph
    from manager import Manager


def server(graph_api: "Graph", model: "Manager"):
    app = FastAPI()
    origins = [
        "http://localhost:4321",
    ]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/")
    async def root():
        return {"message": "Hello World"}

    @app.get("/health")
    async def health():
        return {"status": "ok"}

    @app.get("/agents")
    async def agents():
        return [agent.get_json() for agent in model.agents]

    @app.get("/transitions")
    async def transitions():
        return graph_api.transition_matrix()

    @app.websocket("/ws")
    async def webSocket(websocket: WebSocket):
        await websocket.accept()
        con = Connection(websocket, graph_api)
        await con.listen()

    @app.websocket("/ws/vehicles")
    async def vehicles(websocket: WebSocket):
        await websocket.accept()
        con = VehicleConnection(websocket, model)
        await con.listen()

    conf = uvicorn.Config(app, host="0.0.0.0", port=CONFIG["PORT"], log_level="info")
    server = uvicorn.Server(conf)
    server.run()

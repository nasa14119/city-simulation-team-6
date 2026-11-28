from asyncio import Queue
from typing import TYPE_CHECKING

from fastapi import WebSocket
from fastapi.encoders import jsonable_encoder

from observer import Events, Observer, manager

if TYPE_CHECKING:
    from src.graph import Graph


class Connection(Observer):
    def __init__(self, ws: WebSocket):
        self.ws = ws
        manager.attachObserver(self)
        self.events = Queue()

    async def init_map(self, graph_api: "Graph"):
        payload = graph_api.get_json()
        await self.ws.send_json(
            jsonable_encoder({"event": Events.MAP_UPDATE.value, "payload": payload})
        )

    async def send(self):
        while True:
            event = await self.events.get()
            await self.ws.send_json(jsonable_encoder(event))

    def notify(self, event, payload):
        self.events.put_nowait({"event": event, "payload": payload})

    def disconect(self):
        manager.detattachObserver(self)

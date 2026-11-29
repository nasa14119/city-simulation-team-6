from asyncio import Queue, TaskGroup, get_running_loop
from json import JSONDecodeError
from typing import TYPE_CHECKING

from fastapi import WebSocket
from fastapi.encoders import jsonable_encoder
from fastapi.websockets import WebSocketDisconnect

from observer import Events, Observer, manager

if TYPE_CHECKING:
    from src.graph import Graph


class Connection(Observer):
    def __init__(self, ws: WebSocket, graph_api: "Graph"):
        self.ws = ws
        manager.attachObserver(self)
        self.graph_api = graph_api
        self.events = Queue()
        self.loop = get_running_loop()

    async def send_map(self):
        payload = self.graph_api.get_json()
        await self.events.put(
            jsonable_encoder({"event": Events.MAP_UPDATE.value, "payload": payload})
        )

    async def send(self):
        while True:
            event = await self.events.get()
            await self.ws.send_json(event)

    async def recive(self):
        while True:
            try:
                data = await self.ws.receive_json()
                match data["message"]:
                    case Events.MAP_UPDATE.value:
                        await self.send_map()
            except (JSONDecodeError, KeyError):
                pass

    async def listen(self):
        try:
            async with TaskGroup() as tg:
                tg.create_task(self.send())
                tg.create_task(self.recive())
        except* WebSocketDisconnect:
            pass
        finally:
            self.disconect()

    def notify(self, event, payload):
        if event in [Events.MAP_UPDATE, Events.AGENT_MOVE]:
            dump = jsonable_encoder({"event": event, "payload": payload})
            self.events.put_nowait(dump)
        if event == Events.AGENT_DESTINATION:
            self.events.put_nowait(
                {"event": event.value, "payload": {"id": str(payload.id)}}
            )

    def disconect(self):
        manager.detattachObserver(self)

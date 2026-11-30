from asyncio import Queue, TaskGroup
from enum import Enum
from json import JSONDecodeError
from typing import TYPE_CHECKING

from fastapi import WebSocket
from fastapi.encoders import jsonable_encoder
from fastapi.websockets import WebSocketDisconnect

from observer import EventListener, Events, manager

if TYPE_CHECKING:
    from manager import Manager


class Changes(Enum):
    ADD = "add"
    REMOVE = "remove"


class Connection(EventListener):
    def __init__(self, ws: WebSocket, model: "Manager"):
        self.ws = ws
        manager.on(Events.AGENT_COUNT_UPDATE, self)
        self.model = model
        self.events = Queue()

    async def send(self):
        while True:
            event = await self.events.get()
            await self.ws.send_json(event)

    async def recive(self):
        while True:
            try:
                data = await self.ws.receive_json()
                if not isinstance(data["count"], int):
                    continue
                match data["event"]:
                    case Changes.ADD.value:
                        self.model.enqueue((Changes.ADD, data["count"]))
                    case Changes.REMOVE.value:
                        self.model.enqueue((Changes.REMOVE, data["count"]))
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

    def notify(self, payload):
        self.events.put_nowait(jsonable_encoder({"vehicles": self.model.vehicle_count}))

    def disconect(self):
        manager.removeListener(Events.AGENT_COUNT_UPDATE, self)

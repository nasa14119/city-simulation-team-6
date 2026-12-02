from abc import ABC, abstractmethod
from enum import Enum
from itertools import count
from typing import TYPE_CHECKING

import numpy as np
from numpy.typing import NDArray

if TYPE_CHECKING:
    from .. import Graph


class Direction(Enum):
    Left = "left"
    Right = "right"
    Up = "up"
    Down = "down"
    Idle = "idle"


class NodeTypes(Enum):
    EMPTY = "empty"
    STREET = "street"
    BUILDING = "building"
    STOPLIGHT = "stopLight"


couter = count(1)
EMPTY_CONS = lambda: dict[Direction, NodeBase | None](
    {
        Direction.Left: None,
        Direction.Right: None,
        Direction.Up: None,
        Direction.Down: None,
    }
)
JSON = (
    dict[str, int | str | None]
    | dict[str, "JSON"]
    | dict[str, list[int | str | None]]
    | dict[str, list["JSON"]]
)


class NodeBase(ABC):
    def __init__(self, cors: tuple[int, int]):
        self.id = next(couter)
        self._cors = cors

    @property
    def cors(self) -> tuple[int, int]:
        return self._cors

    @abstractmethod
    def get_json(self) -> dict:
        return {"type": self.type.value}

    @property
    @abstractmethod
    def type(self) -> NodeTypes:
        pass

    def get_transitions(self) -> JSON:
        return {"id": self.id, "type": self.type.value}

    @abstractmethod
    def connect_graph(self, instance: "Graph") -> None:
        pass

    def grab_surrounding(self, graph: NDArray[np.object_]):
        options = []
        y, x = self.cors
        if x > 0:
            options.append(graph[y][x - 1])
        if x < graph.shape[1] - 1:
            options.append(graph[y][x + 1])
        if y > 0:
            options.append(graph[y - 1][x])
        if y < graph.shape[0] - 1:
            options.append(graph[y + 1][x])
        return options

    def grab_surrounding_directionated(
        self,
        graph: NDArray[np.object_],
        filter: None | NodeTypes = None,
        filters: None | list[NodeTypes] = None,
    ):
        options: dict[Direction, None | NodeBase] = EMPTY_CONS()
        y, x = self.cors
        if x > 0:
            options[Direction.Left] = graph[y][x - 1]
        if x < graph.shape[1] - 1:
            options[Direction.Right] = graph[y][x + 1]
        if y > 0:
            options[Direction.Up] = graph[y - 1][x]
        if y < graph.shape[0] - 1:
            options[Direction.Down] = graph[y + 1][x]
        if filter:
            for key, value in options.items():
                if value and value.type != filter:
                    options[key] = None
        if not filters:
            filters = []
        if filters:
            for key, value in options.items():
                if value and value.type not in filters:
                    options[key] = None
        return options

    @property
    def totalWeight(self) -> int:
        return 0


class Empty(NodeBase):
    @property
    def type(self):
        return NodeTypes.EMPTY

    def connect_graph(self, instance) -> None:
        return super().connect_graph(instance)

    def get_json(self):
        return super().get_json()

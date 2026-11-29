from enum import Enum
from typing import TYPE_CHECKING, cast

import numpy as np

from .node_base import Direction, NodeTypes
from .street import Street

if TYPE_CHECKING:
    from graph import Graph


class Horientation(Enum):
    Y = "Y_AXIS"
    X = "X_AXIS"


OPTIONS = {"S": Horientation.Y, "s": Horientation.X}


class StopLight(Street):
    def __init__(self, cors, direction):
        super().__init__(cors, Direction.Idle)
        self.horientation = OPTIONS[direction]
        self.max_time = np.random.randint(4, 8)
        self.time = self.max_time
        self.isBlocked = False

    def connect_graph(self, instance: "Graph") -> None:
        surrounding = self.grab_surrounding_directionated(
            instance.graph, filter=NodeTypes.STREET
        )
        instance.stop_lights.append(self)
        if self.horientation == Horientation.Y:
            if surrounding[Direction.Up]:
                self.direction = cast(Street, surrounding[Direction.Up]).direction
            else:
                self.direction = cast(Street, surrounding[Direction.Down]).direction
        if self.horientation == Horientation.X:
            if surrounding[Direction.Left]:
                self.direction = cast(Street, surrounding[Direction.Left]).direction
            else:
                self.direction = cast(Street, surrounding[Direction.Right]).direction
        return super().connect_graph(instance)

    def step(self):
        if self.time == 1:
            self.isBlocked = not self.isBlocked
            self.time = self.max_time
            return
        self.time -= 1

    @property
    def type(self) -> NodeTypes:
        return NodeTypes.STOPLIGHT

    def get_json(self) -> dict:
        return {**super().get_json(), "state": self.isBlocked, "time": self.time}

from enum import Enum
from random import choice
from typing import cast

import numpy as np
from numpy._typing import NDArray

from .node_base import Direction, NodeBase, NodeTypes
from .street import Street


class Skins(Enum):
    BaseA = "A"
    BaseB = "B"
    BaseC = "C"


class Building(NodeBase):
    def __init__(self, cors) -> None:
        super().__init__(cors)
        self.door: Street | None = None
        self.skin = choice(list(Skins))
        self.height = np.random.randint(2, 11)
        self.orientation = Direction.Idle

    def connect_graph(self, instance):
        self.pick_random_door(instance.graph)
        instance.buildings.add_building(self)

    def pick_random_door(self, graph: NDArray[np.object_]):
        # Grab surrounding options
        options = self.grab_surrounding(graph)
        options = [opt for opt in options if opt.type == NodeTypes.STREET]
        if not options:
            raise IndexError("No street arround building")
        pick = np.random.choice(options)
        # Get nodes direction
        for key, node in self.grab_surrounding_directionated(
            graph, filter=NodeTypes.STREET
        ).items():
            if node == pick:
                self.orientation = key
        self.add_door(pick)

    def add_door(self, door: Street):
        self.door = door

    def get_json(self) -> dict:
        return {
            **super().get_json(),
            "height": self.height,
            "skin": self.skin.value,
            "orientation": self.orientation.value,
        }

    @property
    def type(self):
        return NodeTypes.BUILDING

    def get_transitions(self):
        return {
            **super().get_transitions(),
            "door": {self.orientation.value: cast("Street", self.door).id},
        }

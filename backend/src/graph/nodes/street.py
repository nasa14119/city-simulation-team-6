from typing import cast

import numpy as np

from observer import Events, MakeEventProducer

from .node_base import EMPTY_CONS, Direction, NodeBase, NodeTypes

DIRECTIONS = {
    ">": Direction.Right,
    "<": Direction.Left,
    "∧": Direction.Up,
    "∨": Direction.Down,
    "v": Direction.Down,
    "^": Direction.Up,
}

OPPOSITES = {
    Direction.Right: Direction.Left,
    Direction.Left: Direction.Right,
    Direction.Down: Direction.Up,
    Direction.Up: Direction.Down,
}

BLOCKED_PENALTY = lambda s=None: int(np.sqrt((s or 1) * 100))

trafic_producer = MakeEventProducer(Events.TRAFFIC_UPDATE)


class Street(NodeBase):
    def __init__(self, cors, direction):
        super().__init__(cors)
        if not isinstance(direction, Direction):
            self.direction: Direction = DIRECTIONS[direction]
        else:
            self.direction = direction
        self.vehicles = []
        self.conections: dict[Direction, Street] = {}
        self.isBlocked = False
        self.time = 0
        self.__totalWeight: int = 0
        self.__weight = 1

    @property
    def weight(self):
        return self.__weight

    @weight.setter
    def weight(self, count):
        self.__totalWeight += count
        self.__weight = count

    @property
    def totalWeight(self):
        return self.__totalWeight

    @property
    def neighbors(self):
        return [(s, dir) for dir, s in self.conections.items()]

    def calc_weight(self):
        hasVehicle = 0 if self.isFree() else 20
        penalty = 0 if not self.isBlocked else BLOCKED_PENALTY(self.time)
        self.weight = 1 + hasVehicle + penalty
        if self.canContinue():
            self.weight += self.next_in_direction().calc_weight()
        return self.weight

    def next_in_direction(self):
        return self.conections[self.direction]

    def connect(self, con: "Street"):
        self.conections[con.direction] = con

    def canContinue(self):
        if not self.direction in self.conections:
            return False
        return self.next_in_direction().direction == self.direction

    def canTransit(self):
        return not self.isBlocked and self.isFree()

    def isFree(self):
        return not self.vehicles

    def leave(self, vehicle):
        self.vehicles = [v for v in self.vehicles if vehicle != v]
        cost = self.calc_weight()
        if cost < 2:
            trafic_producer.send(self)

    def enter(self, vehicle):
        self.vehicles.append(vehicle)
        cost = self.calc_weight()
        if cost > 10:
            trafic_producer.send(self)

    def connect_graph(self, instance) -> None:
        pending = self.grab_surrounding_directionated(
            instance.graph, filters=[NodeTypes.STREET, NodeTypes.STOPLIGHT]
        )
        opposite = OPPOSITES[self.direction]
        for key, node in pending.items():
            node = cast(Street, node)
            if not node:
                continue
            if key == opposite and node.direction == self.direction:
                continue
            if OPPOSITES[key] == node.direction:
                continue
            if node:
                self.conections[key] = node

    def get_transitions(self):
        conections = {**EMPTY_CONS(), **self.conections}
        conections = {
            dir.value: None if node == None else node.id
            for dir, node in conections.items()
        }
        return {
            **super().get_transitions(),
            "direction": self.direction.value,
            "conections": conections,
        }

    def get_json(self) -> dict:
        return {**super().get_json(), "weight": self.weight}

    @property
    def type(self) -> NodeTypes:
        return NodeTypes.STREET

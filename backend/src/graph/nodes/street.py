from typing import cast

import numpy as np

from observer import Events, MakeEventProducer

from .node_base import Direction, NodeBase, NodeTypes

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

BLOCKED_PENALTY = lambda s=None: int(np.sqrt(s or 1))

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
        self.weight = 1
        self.time = 0

    @property
    def neighbors(self):
        return [(s, dir) for dir, s in self.conections.items()]

    def calc_weight(self):
        hasVehicle = 0 if self.isFree() else 1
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
        return self.direction in self.conections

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
            instance.graph, filters=[self.type, NodeTypes.STOPLIGHT]
        )
        opposite = OPPOSITES[self.direction]
        for key, node in pending.items():
            node = cast(Street, node)
            if not node:
                continue
            if key == opposite and node.direction == self.direction:
                continue
            if node:
                self.conections[key] = node

    def get_json(self) -> dict:
        return {**super().get_json(), "weight": self.weight}

    @property
    def type(self) -> NodeTypes:
        return NodeTypes.STREET

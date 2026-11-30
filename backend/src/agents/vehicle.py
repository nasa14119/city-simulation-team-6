from observer import Events, MakeEventProducer

from .agent_base import AgentBase

move_producer = MakeEventProducer(Events.AGENT_MOVE)
destination_producer = MakeEventProducer(Events.AGENT_DESTINATION)
despawn_producer = MakeEventProducer(Events.AGENT_DESPAWN)


class Vehicle(AgentBase):
    def step(self):
        if self.street == self.goal or not self.path:
            return
        next_node, direction = self.path[-1]
        if not next_node.canTransit():
            return
        self.street.leave(self)
        self.position = next_node.cors
        self.street.enter(self)
        self.orientation = direction
        if self.path:
            self.path.pop()
        move_producer.send(
            {
                "id": self.id,
                "position": [*self.position],
                "direction": self.street.direction.value,
            }
        )
        if not self.path:
            destination_producer.send(self)
            self.position = self.goal.cors

    def despawn(self):
        self.street.leave(self)
        despawn_producer.send(self)

    def recalc(self):
        self.start = self.street
        path, cost = self.astar(self.start, self.goal)
        if cost < self.cost:
            self.path = path

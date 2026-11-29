from observer import Events, MakeEventProducer

from .agent_base import AgentBase

move_producer = MakeEventProducer(Events.AGENT_MOVE)


class Vehicle(AgentBase):
    def step(self):
        next_node, direction = self.path[-1]
        if not next_node.canTransit:
            return
        self.street.leave(self)
        self.position = next_node.cors
        self.street.enter(self)
        self.orientation = direction
        self.path.pop()
        move_producer.send({"id": self.id, "position": [*self.position]})

    def despawn(self):
        self.street.leave(self)

    def recalc(self):
        self.start = self.street
        path, cost = self.astar(self.start, self.goal)
        if cost < self.cost:
            self.path = path

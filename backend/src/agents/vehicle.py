from observer import Events, MakeEventProducer

from .agent_base import AgentBase

move_producer = MakeEventProducer(Events.AGENT_MOVE)
destination_producer = MakeEventProducer(Events.AGENT_DESTINATION)
despawn_producer = MakeEventProducer(Events.AGENT_DESPAWN)
stuck_produce = MakeEventProducer(Events.TRAFFIC_UPDATE)

max_time_stop = 15


class Vehicle(AgentBase):
    def __init__(self, intance, start=None) -> None:
        super().__init__(intance, start)

    def step(self):
        if not self.path:
            destination_producer.send(self)
            self.position = self.goal.cors
            return
        next_node, direction = self.path[-1]
        if not next_node.canTransit():
            self.stopFor += 1
            self.street.weight += 1
            if self.stopFor >= max_time_stop:
                stuck_produce.send()
                self.stopFor = 0
            return
        self.stopFor = 0
        self.street.leave(self)
        self.position = next_node.cors
        self.street.enter(self)
        self.orientation = direction
        if self.path:
            self.path.pop()
        move_producer.send(self.get_json())

    def despawn(self):
        self.street.leave(self)
        despawn_producer.send(self)

    def recalc(self):
        self.start = self.street
        path, _ = self.astar(self.start, self.goal)
        self.path = path

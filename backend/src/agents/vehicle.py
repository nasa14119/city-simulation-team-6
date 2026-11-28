from .agent_base import AgentBase


class Vehicle(AgentBase):
    def step(self):
        next_node, direction = self.path[-1]
        if not next_node.canTransit:
            return
        self.orientation = direction
        self.position = next_node.cors
        self.path.pop()

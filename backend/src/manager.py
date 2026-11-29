from operator import attrgetter

from agents.vehicle import Vehicle
from graph import graph_api
from observer import EventListener, Events, MakeEventProducer, manager

DEFAULT_VEHICLES = 2
from agents import AgentBase


class TrafficManager(EventListener):
    def __init__(self, sim_manager: "Manager") -> None:
        self.producer = MakeEventProducer(Events.MAP_UPDATE)
        self.manager = sim_manager
        manager.on(Events.TRAFFIC_UPDATE, self)

    def notify(self, payload):
        for a in self.manager.agents:
            a.recalc()
        return self.producer.send(graph_api.get_json())


class SpawnManagment(EventListener):
    def __init__(self, sim_manager: "Manager"):
        self.manager = sim_manager
        manager.on(Events.AGENT_DESTINATION, self)

    def new_agent(self):
        return Vehicle(graph_api)

    def spawn_agents(self, count):
        for _ in range(count):
            self.manager.agents.append(self.new_agent())

    def notify(self, payload):
        payload.despawn()
        self.manager.agents = [
            *[a for a in self.manager.agents if a.id != payload.id],
            self.new_agent(),
        ]


class Manager:
    def __init__(self) -> None:
        self.__agents_count = DEFAULT_VEHICLES
        self.agents: list[AgentBase] = []
        self.traffic_manager = TrafficManager(self)
        self.spawn_manager = SpawnManagment(self)
        self.spawn_manager.spawn_agents(self.__agents_count)

    @property
    def agents_count(self) -> int:
        return self.__agents_count

    @agents_count.setter
    def agents_count(self, count):
        if count < 1:
            print("Value need to be greater than 1")
            return
        if count < self.__agents_count:
            if self.__agents_count - count < 0:
                print("Value not valid")
                return
            deleting = self.__agents_count - count
            for a in self.agents[-deleting]:
                a.despawn()
            self.agents = self.agents[0:-deleting]
            return
        self.spawn_manager.spawn_agents(count - self.__agents_count)
        self.__agents_count = len(self.agents)

    def step(self):
        current = sorted(self.agents, key=attrgetter("priority"))
        for agent in current:
            agent.step()

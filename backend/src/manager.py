from operator import attrgetter

from agents.agent_base import PathNotFound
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
        self.vehicles = []
        manager.on(Events.AGENT_DESTINATION, self)

    def new_agent(self):
        while True:
            try:
                return Vehicle(graph_api)
            except PathNotFound as e:
                print([n.cors for n in e.nodes])

    def spawn_vehicles(self, count):
        for _ in range(count):
            self.vehicles.append(self.new_agent())
            self.manager.agents.append(self.vehicles[-1])

    def notify(self, payload):
        payload.despawn()
        self.manager.agents = [
            *[a for a in self.manager.agents if a != payload],
            self.new_agent(),
        ]
        self.vehicles = [v for v in self.vehicles if v != payload]


class Manager:
    def __init__(self) -> None:
        self.__vehicles_count = DEFAULT_VEHICLES
        self.agents: list[AgentBase] = []
        self.traffic_manager = TrafficManager(self)
        self.spawn_manager = SpawnManagment(self)
        self.spawn_manager.spawn_vehicles(self.__vehicles_count)

    @property
    def vehicle_count(self) -> int:
        return self.__vehicles_count

    @vehicle_count.setter
    def vehicle_count(self, count):
        if count < 1:
            print("Value need to be greater than 1")
            return
        if count < self.__vehicles_count:
            if self.__vehicles_count - count < 0:
                print("Value not valid")
                return
            deleting = self.__vehicles_count - count
            vehicles = self.spawn_manager.vehicles[-deleting]
            for a in vehicles:
                a.despawn()
            self.agents = [a for a in self.agents if a not in vehicles]
            return
        self.spawn_manager.spawn_vehicles(count - self.__vehicles_count)
        self.__vehicles_count = len(self.agents)

    def step(self):
        current = sorted(self.agents, key=attrgetter("priority"))
        for agent in current:
            agent.step()

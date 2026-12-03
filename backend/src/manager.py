from operator import attrgetter
from queue import Queue
from threading import RLock
from typing import cast

from agents.agent_base import PathNotFound
from agents.vehicle import Vehicle
from connection_agents import Changes
from graph import graph, graph_api
from graph.nodes import NodeBase, NodeTypes, Street
from observer import EventListener, Events, MakeEventProducer, manager

DEFAULT_VEHICLES = 50
from agents import AgentBase

agents_lock = RLock()


class TrafficManager(EventListener):
    def __init__(self, sim_manager: "Manager") -> None:
        self.producer = MakeEventProducer(Events.MAP_UPDATE)
        self.manager = sim_manager
        manager.on(Events.TRAFFIC_UPDATE, self)

    def notify(self, payload):
        check = [NodeTypes.STREET, NodeTypes.STOPLIGHT]
        for node in graph_api.graph.flat:
            node = cast(NodeBase, node)
            if node.type not in check:
                continue
            cast(Street, node).calc_weight()
        for a in self.manager.agents:
            a.recalc()
        return self.producer.send(graph_api.get_json())


class SpawnManagment(EventListener):
    def __init__(self, sim_manager: "Manager"):
        self.manager = sim_manager
        self.vehicles = []
        manager.on(Events.AGENT_DESTINATION, self)
        self.pos = 0
        self.spawn = [
            (0, 0),
            (graph.shape[0] - 1, 0),
            (0, graph.shape[1] - 1),
            (graph.shape[0] - 1, graph.shape[1] - 1),
        ]

    def new_agent(self):
        start = self.spawn[self.pos]
        self.pos = (self.pos + 1) % 4
        while True:
            try:
                return Vehicle(graph_api, start=start)
            except PathNotFound:
                pass
                # print([n.cors for n in e.nodes])

    def spawn_vehicles(self, count):
        with agents_lock:
            for _ in range(count):
                self.vehicles.append(self.new_agent())
                self.manager.agents.append(self.vehicles[-1])

    def notify(self, payload: "AgentBase"):
        vehicle = self.new_agent()
        with agents_lock:
            self.manager.agents = [
                vehicle,
                *[a for a in self.manager.agents if a != payload],
            ]
            self.vehicles = [vehicle, *[v for v in self.vehicles if v != payload]]
        payload.despawn()


agents_change_produce = MakeEventProducer(Events.AGENT_COUNT_UPDATE)


class Manager:
    def __init__(self) -> None:
        self.agents: list[AgentBase] = []
        self.traffic_manager = TrafficManager(self)
        self.spawn_manager = SpawnManagment(self)
        self.spawn_manager.spawn_vehicles(DEFAULT_VEHICLES)
        self.queue_changes: Queue[tuple[Changes, int]] = Queue()

    def enqueue(self, action: tuple[Changes, int]):
        self.queue_changes.put(action)

    def make_change(self):
        if self.queue_changes.empty():
            return
        action, amount = self.queue_changes.get()
        match action:
            case Changes.ADD:
                self.spawn_manager.spawn_vehicles(amount)
                agents_change_produce.send()
            case Changes.REMOVE:
                self.remove_vehicles(amount)
                agents_change_produce.send()

    def remove_vehicles(self, amount):
        if self.vehicle_count - amount < 0:
            return
        with agents_lock:
            to_remove = self.spawn_manager.vehicles[-amount:]
            for v in to_remove:
                v.despawn()
            self.spawn_manager.vehicles = self.spawn_manager.vehicles[0:-amount]
            remove_set = set(to_remove)
            self.agents = [a for a in self.agents if a not in remove_set]

    @property
    def vehicle_count(self) -> int:
        return len(self.spawn_manager.vehicles)

    def step(self):
        current = sorted(self.agents, key=attrgetter("priority"))
        for agent in current:
            agent.step()
        self.make_change()

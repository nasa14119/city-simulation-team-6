import heapq
import math
from abc import ABC, abstractmethod
from itertools import count
from typing import TYPE_CHECKING, cast
from uuid import uuid4

if TYPE_CHECKING:
    from src.graph import Graph
    from src.graph.nodes import Direction, Street


class PathNotFound(Exception):
    def __init__(self, nodes: list["Street"]) -> None:
        super().__init__("Path not found to get to goal nodes")
        self.nodes = nodes


class AgentBase(ABC):
    @abstractmethod
    def step(self):
        pass

    @abstractmethod
    def despawn(self):
        pass

    @abstractmethod
    def recalc(self):
        pass

    @property
    def priority(self):
        return self.street.weight

    @property
    def street(self) -> "Street":
        return cast("Street", self.graph[self.position])

    def get_json(self):
        return {
            "id": self.id,
            "position": [*self.position],
            "direction": self.street.direction.value,
        }

    def __init__(self, intance: "Graph", start=None) -> None:
        self.graph = intance.graph
        self.start = cast("Street", self.graph[start]) if start else None
        self.building_api = intance.buildings
        self.id = uuid4()
        self.stopFor = 0
        self.define_rute()

    @staticmethod
    def __heuristic_fun(s1: "Street"):
        y, x = s1.cors
        return lambda s2: abs(x - s2.cors[1]) + abs(y - s2.cors[0])

    def define_rute(self):
        fallback, goal = self.building_api.get_path()
        if self.start == None:
            self.start = fallback
        self.position = self.start.cors
        self.orientation = self.start.direction
        self.path, self.cost = self.astar(self.start, goal)
        self.goal = goal

    def __reconstruct_path(
        self,
        came_from: dict["Street", tuple["Street", "Direction"]],
        start: "Street",
        end: "Street",
        g_score: dict["Street", int],
    ):
        node = end
        path = []
        cost = 0
        while node != start:
            prev, direction = came_from[node]
            cost += g_score.get(node, 0)
            path.append((node, direction))
            node = prev
        return path, cost

    def astar(self, start: "Street", goal: "Street"):
        h = self.__heuristic_fun(goal)
        open_set: list[tuple[float, int, Street]] = []
        tie_brake = count()
        heapq.heappush(open_set, (h(start), next(tie_brake), start))
        g_score = {start: start.weight}
        came_from: dict[Street, tuple[Street, Direction]] = {}
        while open_set:
            current_f, _, current = heapq.heappop(open_set)
            if current == goal:
                return self.__reconstruct_path(came_from, start, goal, g_score)
            if current_f > g_score[current] + h(current):
                continue
            for neighbor in current.neighbors:
                node, direction = neighbor
                tentative = g_score[current] + node.weight
                if tentative < g_score.get(node, math.inf):
                    came_from[node] = (current, direction)
                    g_score[node] = tentative
                    f_score = tentative + h(node)
                    heapq.heappush(open_set, (f_score, next(tie_brake), node))

        raise PathNotFound([start, goal])

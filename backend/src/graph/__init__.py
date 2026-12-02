import json
from pathlib import Path
from typing import cast

import numpy as np
import pandas as pd

from definitions import OUT_DIR

from .buildings import Buildings
from .nodes import NodeBase, node_factory

MAP_PATH = Path(__file__).parent / "map.txt"


class Graph:
    def __init__(self, path) -> None:
        self.graph = self.read_map_file(path)
        self.buildings = Buildings()
        self.__connect_graph()

    def read_map_file(self, path):
        with open(path, "r") as file:
            line = file.readline().strip()
            row, column = [int(num) for num in line.split(" ")]
            graph = np.empty((row, column), dtype=NodeBase)
            for j in range(row):
                line = file.readline().strip()
                for i, ch in enumerate(line):
                    Node = node_factory(ch)
                    node = Node((j, i))
                    graph[j][i] = node
        return graph

    def get_json(self):
        fun = np.vectorize(lambda n: cast(NodeBase, n).get_json(), otypes=[object])
        return fun(self.graph).tolist()

    def update_stop_lights(self):
        for stop_light in self.stop_lights:
            stop_light.step()

    def __connect_graph(self):
        graph = self.graph
        self.stop_lights = []
        self.conections = np.empty(graph.shape, dtype=object)
        for node in graph.flat:
            node = cast(NodeBase, node)
            node.connect_graph(self)

    def transition_matrix(self):
        graph = self.graph
        out = np.empty(graph.shape, dtype=dict)
        for index, node in np.ndenumerate(graph):
            out[index] = cast(NodeBase, node).get_transitions()
        return out.tolist()

    def export_transition_matrix(self):
        with open(OUT_DIR / "transition-matrix.json", "w", encoding="utf-8") as f:
            json.dump(self.transition_matrix(), f, indent=2)

    def export_heat_map(self):
        df = pd.DataFrame(
            np.empty(graph.shape, dtype=int),
            index=range(graph.shape[0]),
            columns=range(graph.shape[1]),
        )
        for index, node in np.ndenumerate(graph):
            node = cast(NodeBase, node)
            df.iloc[index[0], index[1]] = node.totalWeight
        df.to_csv(OUT_DIR / "heat-map.csv", index=False)


graph_api = Graph(MAP_PATH)
graph = graph_api.graph
buildings_api = graph_api.buildings

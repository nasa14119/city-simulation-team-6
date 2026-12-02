from threading import Thread
from time import sleep
from typing import cast

import numpy as np
import pandas as pd

from definitions import OUT_DIR
from graph import graph_api
from graph.nodes import NodeBase

# from hello import main
from manager import Manager
from router import server

if __name__ == "__main__":
    model = Manager()
    api = Thread(target=server, daemon=True, args=(graph_api, model))
    api.start()
    # main()
    try:
        while True:
            model.step()
            graph_api.updtate_stop_lights()
            sleep(1)
        # api.join()
    finally:
        graph = graph_api.graph
        df = pd.DataFrame(
            np.empty(graph.shape, dtype=int),
            index=range(graph.shape[0]),
            columns=range(graph.shape[1]),
        )
        for index, node in np.ndenumerate(graph):
            node = cast(NodeBase, node)
            df.iloc[index[0], index[1]] = node.totalWeight
        df.to_csv(OUT_DIR / "heat-map.csv", index=False)

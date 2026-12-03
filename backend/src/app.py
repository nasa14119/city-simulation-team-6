from threading import Thread
from time import sleep

from graph import graph_api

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
            graph_api.update_stop_lights()
            sleep(0.2)
        # api.join()
    finally:
        graph_api.export_heat_map()
        graph_api.export_transition_matrix()

from threading import Thread
from time import sleep

from graph import graph_api
from hello import main
from manager import Manager
from router import server

if __name__ == "__main__":
    api = Thread(target=server, daemon=True, args=(graph_api,))
    api.start()
    # main()
    model = Manager()
    while True:
        model.step()
        sleep(5)
    # api.join()

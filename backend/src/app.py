from threading import Thread

from graph import graph_api
from hello import main
from router import server

if __name__ == "__main__":
    api = Thread(target=server, daemon=True, args=(graph_api,))
    api.start()
    main()
    # api.join()

from collections.abc import Callable

from .building import Building
from .node_base import Direction, Empty, NodeBase, NodeTypes
from .stop_light import StopLight
from .street import DIRECTIONS, Street

NodeFactory = Callable[[tuple[int, int]], NodeBase]
__all__ = ["Building", "Direction", "Empty", "NodeBase", "NodeTypes", "Street"]


def node_factory(type: str) -> NodeFactory:
    if type in DIRECTIONS:
        return lambda cors: Street(cors, type)
    if type in "Ss":
        return lambda cors: StopLight(cors, type)
    if type == "#":
        return lambda cors: Empty(cors)
    if type in "DBbd":
        return lambda cors: Building(cors)
    raise TypeError(f"No case was match for {type}")

"""Rebuild the lightweight Safari layer from an OSM API map extract.

Run from the repository root with Python 3 and Shapely 2 installed.
"""
import json
import math
from pathlib import Path
import sys

from shapely.geometry import LineString, Point, Polygon

elements = json.loads(Path(sys.argv[1]).read_text())["elements"]
nodes = {
    e["id"]: [
        round((e["lon"] - 34.8280447) * 111320 * math.cos(math.radians(32.0602592)), 2),
        round((32.0602592 - e["lat"]) * 110901.5, 2),
    ]
    for e in elements if e["type"] == "node"
}
ways = {e["id"]: e for e in elements if e["type"] == "way"}
route = next(e for e in elements if e["type"] == "relation" and e["id"] == 20742974)
drive = {m["ref"] for m in route["members"] if m["type"] == "way"}
boundary = [nodes[i] for i in ways[1003998576]["nodes"]]
park = Polygon(boundary)
paths, lakes, exhibits, buildings = [], [], [], []
# Include the cut-through and the two approaches to the drive-through gate.
drive.update([34248170, 1009999312, 1009999313])
approach = {513095443, 1255674350, 1255674351, 1255674352}
for key, way in sorted(ways.items()):
    tag = way.get("tags", {})
    points = [nodes[i] for i in way["nodes"]]
    road = tag.get("highway")
    if key in drive or key in approach or (
        road in ("service", "track", "footway", "pedestrian")
        and park.buffer(1).covers(LineString(points))
    ):
        if key == 1009999313:
            points = points[:-2]  # The original parking street covers the rest.
        kind = "service" if road == "service" else "path"
        width = 6.6 if key in drive else 4.5 if kind == "service" else 2.8
        paths.append(dict(id=key, points=points, kind=kind, width=width))
    elif len(points) > 3 and points[0] == points[-1] and park.covers(Point(points[0])):
        if tag.get("natural") == "water":
            lakes.append(points)
        elif tag.get("building"):
            buildings.append(points)
        elif tag.get("natural") in ("sand", "grassland") and tag.get("name"):
            exhibits.append(dict(name=tag.get("name:en", tag["name"]), points=points,
                                 sand=tag["natural"] == "sand"))

data = dict(boundary=boundary, paths=paths, lakes=lakes, exhibits=exhibits, buildings=buildings)
assert len(lakes) == 3 and len(drive) == 17
with Path("map/safari.json").open("w") as f:
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    f.write("\n")
print({k:len(v) for k,v in data.items()})

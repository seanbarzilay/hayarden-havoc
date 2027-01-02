"""Build the outer districts from OpenStreetMap ways. Run from repository root.
Requires Python 3, Shapely 2 and mapbox-earcut. Pass a local Overpass JSON
response from the query in map/README.md as the first argument.
"""

import gzip
import json
import math
import random
import re
import sys
from pathlib import Path

import mapbox_earcut
import numpy as np
import shapely as sh
from shapely.geometry import LineString, Point, Polygon, box

source = Path("src/game.js").read_text()


def existing(name):
    first = re.search(r"const " + name + r" *= *\[", source).end()
    return json.loads(re.sub(r",\s*\]", "]", "[" + source[first:].split("\n]")[0] + "]"))


def point(p):
    return (
        round((p["lon"] - 34.8280447) * 111320 * math.cos(math.radians(32.0602592)), 2),
        round((32.0602592 - p["lat"]) * 110901.5, 2),
    )


def coords(shape):
    return [[round(x, 2), round(z, 2)] for x, z in shape.coords]


ways = sorted(
    (w["id"], w["tags"], list(map(point, w["geometry"])))
    for w in json.loads(Path(sys.argv[1]).read_text())["elements"]
)
# Preserve the hand-dressed core, including fictional arenas. Cut passages
# back to the existing road ends instead of painting over the old blocks.
tiles = [[-1840, -1700, 1400, -710], [-1840, -710, -632, 750], [568, -710, 1400, 440]]
region = sh.union_all([box(*r) for r in tiles])
links = [
    (-632, -449, -544, -438),
    (-632, 138, -552, 111),
    (-632, 370, -548, 356),
    (568, 30, 481, 38),
    (568, 107, 461, 98),
    (-632, 524, -528, 510),
]
passages = sh.union_all(
    [box(min(x, u), min(z, v) - 7, max(x, u), max(z, v) + 7) for x, z, u, v in links]
)
allowed = region.union(passages)
backdrop = region.buffer(26)
old = {w["id"] for w in existing("qc")} | {w[0] for w in existing("nationalBuildings")}
old_roads = {w["id"] for w in existing("nationalRoads")}
widths = {
    "primary": 11,
    "secondary": 9,
    "tertiary": 8,
    "residential": 7.2,
    "unclassified": 6.5,
    "living_street": 5.4,
    "service": 4.4,
    "road": 6.5,
    "cycleway": 2.7,
    "footway": 2.2,
    "steps": 1.9,
    "path": 2.3,
    "pedestrian": 4,
}
roads, blocks, parks, labels = [], [], [], []
architecture = {}
paint = {"white":0xF3F2ED, "snow":0xFAF5F5, "floralwhite":0xFFF9EF,
         "antiquewhite":0xFAEBD7, "navajowhite":0xFFDEAD, "oldlace":0xFDF5E6}


def building_profile(tags, area):
    kind = tags["building"]
    levels = tags.get("building:levels", "")
    height = tags.get("height", "").removesuffix(" m")
    house = kind in ("house", "detached", "semidetached_house")
    civic = kind in ("school", "university", "synagogue", "kindergarten", "sports_hall")
    if levels.isdigit():
        floors = int(levels)
    elif re.fullmatch(r"\d+(?:\.\d+)?", height):
        floors = round(float(height) / 3.1)
    elif house or kind in ("shed", "warehouse", "sports_hall") or area < 105:
        floors = 1
    elif civic:
        floors = 2
    else:
        # Unlabelled small villas, walk-ups and large apartment blocks.
        floors = 2 if area < 150 else 3 if area < 235 else 4 if area < 430 else 5
    profile = {}
    if tags.get("roof:shape") in ("hipped", "gabled"):
        profile.update(style="house", shop=False)
    elif civic or house or kind in ("shed", "warehouse") or "amenity" in tags:
        profile.update(style="plain", shop=False)
    elif kind in ("retail", "commercial"):
        profile.update(style="shops", shop=True)
    if tags.get("building:colour") in paint:
        profile["color"] = paint[tags["building:colour"]]
    return max(1, min(50, floors)), profile



for seed, t, p in ways:
    tag = t.get("highway", "")
    name = t.get("name:en") or t.get("name", "")
    if tag:
        tag = tag.removesuffix("_link")
        if tag not in widths or t.get("access") in ("private", "no") or t.get("tunnel") == "yes":
            continue
        if seed in old_roads:
            continue
        if tag in ("steps", "pedestrian"):
            tag = "footway"
        width = widths[tag]
        if t.get("oneway") == "yes" and width >= 7:
            width = 6.4
        if tag == "service" and t.get("service") in ("driveway", "parking_aisle"):
            continue
        for q in sh.get_parts(LineString(p).intersection(allowed)):
            if q.length < 2:
                continue
            roads.append([name, tag, width, coords(q)])
    elif len(p) > 3 and p[0] == p[-1]:
        poly = Polygon(p)
        if not poly.is_valid or poly.area < 12:
            continue
        if "building" in t:
            if seed in old or not backdrop.contains(poly.centroid):
                continue
            if t["building"] in ("roof", "carport", "construction", "ruins"):
                continue
            floors, profile = building_profile(t, poly.area)
            if profile:
                architecture[seed] = profile
            blocks.append([coords(poly.simplify(0.2).exterior)[:-1], floors, seed])
        else:
            for q in sh.get_parts(region.intersection(poly)):
                if q.geom_type != "Polygon" or q.area < 70:
                    continue
                pts = coords(q.simplify(0.25).exterior)[:-1]
                rings = np.array(pts, dtype=np.float64)
                faces = mapbox_earcut.triangulate_float64(
                    rings, np.array([len(pts)], dtype=np.uint32)
                )
                parks.append([pts, faces.tolist()])
                if name and q.area > 2200 and t.get("leisure") == "park":
                    labels.append((name, q))
# Exclude disconnected lanes. Join sidewalks across very small gaps, e.g.
# parallel lanes of a divided boulevard. Preserve street ends at the seams.
lines = [LineString(r[3]) for r in roads]
union = sh.union_all(
    [l.buffer(r[2] * 0.5 + 4.8, quad_segs=2) for l, r in zip(lines, roads)]
    + [Polygon(p).buffer(1) for p, _ in parks]
)
core = max(sh.get_parts(union), key=lambda part: part.area)
sh.prepare(core)
roads = [r for r, l in zip(roads, lines) if core.intersects(l)]
parks = [r for r in parks if core.intersects(Polygon(r[0]))]
lines = [LineString(r[3]) for r in roads]
print(
    len(roads),
    round(sum(l.length for l in lines) / 1000, 2),
    "km",
    len(blocks),
    "buildings",
    len(parks),
    "greens",
    core.bounds,
)
blocks = [b for b in blocks if len(b[0]) >= 3]
footprints = sh.STRtree([Polygon(p) for p, _, _ in blocks])
routes = sh.STRtree(lines)
rng = random.Random(9843)
places = []
names = {
    "הר הבנים": "Har HaBanim",
    "גן אלקס": "Elkes Garden",
    "גן טבנקין": "Tabenkin Garden",
    "חורשת אדיס": "Edis Grove",
    "פארק שרני": "Sharni Park",
    "פארק אריאל שרון": "Ariel Sharon Garden",
    "Givatayim": "Givatayim Park",
    "HaAliya HaShniya Garden": "HaAliya HaShniya",
}


def free(pad, radius):
    return not len(footprints.query(pad, predicate="dwithin", distance=radius))


for name, q in labels:
    if not core.intersects(q) or not (name.isascii() or name in names):
        continue
    spot = q.representative_point()
    if not free(spot, 4):
        continue
    places.append([names.get(name, name), round(spot.x, 2), round(spot.y, 2), 0])
for name in [
    "Sderot Jerusalem",
    "Uziel",
    "Dereh Negba",
    "HaMaavak",
    "HaHistadrut",
    "HaRekhasim",
    "Yosef Zvi",
    "HaMeri",
    "Sheinkin",
    "Golomb",
    "Hazon Ish",
    "HaTefutzot",
    "Zahal",
    "Arlosoroff",
    "HaHagana",
    "Kehilot Yaakov",
    "Tabenkin",
    "HaMea veEkhad",
    "Ben Gurion",
    "Gideon",
    "Yitzhak Rabin",
    "Etzel",
    "Reines",
    "Givati",
    "HaMaayan",
    "Weizmann",
]:
    options = [l for l, r in zip(lines, roads) if name == r[0]]
    if not options or name == "Etzel":
        continue
    line = max(options, key=lambda l: l.length)
    point1 = line.interpolate(0.48, normalized=True)
    if not free(point1, 4) or any(point1.distance(Point(x, z)) < 95 for _, x, z, _ in places):
        continue
    forward = line.interpolate(0.51, normalized=True)
    places.append(
        [
            name,
            round(point1.x, 2),
            round(point1.y, 2),
            round(math.atan2(forward.x - point1.x, forward.y - point1.y), 3),
        ]
    )
print("Landmarks", places)
# Place the street dressing once. Reserve the length of the pavement, not
# just a pivot, and keep doors, crossings and fast travel landings clear.
trees, props, cars, walks = [], [], [], []
occupied = {}


def reserve(spot, r):
    x, z = spot.coords[0]
    i, j = math.floor(x / 8), math.floor(z / 8)
    for a in range(i - 1, i + 2):
        for b in range(j - 1, j + 2):
            if any(
                (x - u) ** 2 + (z - v) ** 2 < (r + q) ** 2 for u, v, q in occupied.get((a, b), ())
            ):
                return False
    occupied.setdefault((i, j), []).append((x, z, r))
    return True


for _, x, z, _ in places:
    reserve(Point(x, z), 5)


def close_to_road(shape, gap, exclude=None):
    return any(
        idx != exclude and shape.distance(lines[idx]) < roads[idx][2] * 0.5 + gap
        for idx in routes.query(shape, predicate="dwithin", distance=6 + gap)
    )


def xy(spot):
    return [round(spot.x, 2), round(spot.y, 2)]


def seed():
    return rng.randint(1, 2147483646)


def roadside_offsets(a, b, side, dx, dz):
    x, z = (a.x + b.x) / 2, (a.y + b.y) / 2

    def offset(across, along=0):
        return Point(x + side * across * dz + along * dx, z - side * across * dx + along * dz)

    return offset


for i, (road, line) in enumerate(zip(roads, lines)):
    width = road[2]
    if width < 5:
        continue
    curb = width * 0.5
    sidewalk = 2.3 if width >= 7.5 else 1.75
    for side in (-1, 1):
        at = rng.uniform(4, 14)
        while at + 5 < line.length:
            a, b = line.interpolate(at - 3), line.interpolate(at + 3)
            at += rng.uniform(8, 14)
            if a.distance(b) < 5.96:
                continue
            angle = math.atan2(b.x - a.x, b.y - a.y)
            dx, dz = math.sin(angle), math.cos(angle)

            offset = roadside_offsets(a, b, side, dx, dz)

            if not region.contains(a) or not region.contains(b):
                continue
            if width >= 7 and rng.random() < 0.32:
                p = offset(curb - 1.16)
                if free(p, 2.5) and not close_to_road(p, 4, i) and reserve(p, 2.55):
                    cars.append([*xy(p), round(angle + (math.pi if side > 0 else 0), 4), seed()])
            if rng.random() < 0.19:
                path = LineString([offset(curb + sidewalk * 0.5, j) for j in [-6, 6]])
                if (
                    line.distance(path) > curb + 0.3
                    and line.distance(path.boundary.geoms[0]) < curb + sidewalk
                    and line.distance(path.boundary.geoms[1]) < curb + sidewalk
                    and free(path, 0.55)
                    and not close_to_road(path, 1, i)
                ):
                    walks.append([*coords(path)[0], *coords(path)[1], seed()])
            kind = rng.choices(
                ["tree", "lamp", "bin", "bench", "stop", "kiosk"], [52, 26, 7, 8, 4, 3]
            )[0]
            r = {
                "tree": 0.65,
                "lamp": 0.36,
                "bin": 0.52,
                "bench": 1.15,
                "stop": 1.98,
                "kiosk": 2.24,
            }[kind]
            p = offset(curb + sidewalk + min(1.5, r) + 0.12)
            if not free(p, r + 0.28) or close_to_road(p, r + 1.65, i) or not reserve(p, r):
                continue
            if kind == "tree":
                trees.append([*xy(p), seed()])
            else:
                props.append([*xy(p), round(angle - side * math.pi / 2, 4), kind, seed()])
for pts, _ in parks:
    poly = Polygon(pts)
    x0, z0, x1, z1 = poly.bounds
    for _ in range(int(poly.area / 42)):
        p = Point(rng.uniform(x0, x1), rng.uniform(z0, z1))
        if poly.contains(p) and free(p, 2) and not close_to_road(p, 1.15) and reserve(p, 3.2):
            trees.append([*xy(p), seed()])
# Seat pairs and path lights face the path instead of arbitrary compass points.
lawns = sh.STRtree([Polygon(p) for p, _ in parks])
for i, (road, line) in enumerate(zip(roads, lines)):
    if road[1] not in ("path", "footway", "cycleway"):
        continue
    for at in range(7, int(line.length) - 3, 17):
        a, b = line.interpolate(at - 1), line.interpolate(at + 1)
        c = line.interpolate(at)
        yaw = math.atan2(b.x - a.x, b.y - a.y) + rng.choice((-1, 1)) * math.pi / 2
        dist = road[2] / 2 + 1.4
        for kind, along, r in [("lamp", 2.4, 0.5), ("bench", 0, 1.15), ("bin", -1.9, 0.52)]:
            if kind == "bin" and rng.random() < 0.6:
                continue
            p = Point(
                c.x - dist * math.sin(yaw) + along * math.cos(yaw),
                c.y - dist * math.cos(yaw) - along * math.sin(yaw),
            )
            if (
                len(lawns.query(p, predicate="within"))
                and free(p, r + 0.35)
                and not close_to_road(p, r)
                and reserve(p, r)
            ):
                props.append([*xy(p), round(yaw, 4), kind, seed()])
data = {
    "tiles": tiles,
    "roads": roads,
    "blocks": blocks,
    "architecture": architecture,
    "parks": parks,
    "places": places,
    "trees": trees,
    "props": props,
    "cars": cars,
    "walks": walks,
}
print({key: len(val) for key, val in data.items()})
encoded = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()
Path("map/districts.pack").write_bytes(gzip.compress(encoded, mtime=0))

# Outer districts of Ramat Gan and Givatayim

Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived map database in [districts.pack](districts.pack) is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The data comes from the 2 January 2027 Overpass extract, projected onto the same local metre grid as HaYarden.

## What the map represents

The outer districts add 1,040 road and path sections totaling 121.33 km, 4,603 building footprints and 70 green spaces. The pack includes 40 named places. Centerlines and footprints follow the map data. Street widths, colors, untagged building heights, facades, parked cars, pedestrians, trees, benches, kiosks and lamps are interpretations. A mapped park, lawn or sports field can share the same grass treatment. Steps are drawn as traversable paths. Some junctions are simplified, and streets stop at the limits of the modeled area.

A two-metre grid flood fill from the shops at #94 estimated 0.739 km² in the previous build and 2.712 km² in this one. It used the player collision radius of 0.19 m, allowed swimming, and followed horizontal and vertical neighbors through the static collision map. This measures accessible space including the lake. It omits temporary obstructions such as passing traffic. Sampling can miss a narrow gap or skip a thin obstacle.

## Building references

The importer uses mapped levels, heights, building uses, roof shapes and colors when available. It estimates missing floor counts from building type and footprint area. Ground floors count as one level. The street renderer orients entrances toward nearby roads and streams balcony slabs, railings, shutters, solar heaters, entrance gardens and shopfronts separately from the distant walls.

The six survey files in `src` match 135 footprints by OpenStreetMap way ID to visual observations from July and August 2022. Source links sit next to the profiles. Examples include [Weizmann](https://www.google.com/maps/@?api=1&map_action=pano&pano=Kx3ptAuset-daXSC5vMvLA&heading=90), [Givatayim Mall](https://www.google.com/maps/@?api=1&map_action=pano&pano=UVWj4xZrtaV52zaw43oktg&heading=25&pitch=20), [Ben Gurion](https://www.google.com/maps/@?api=1&map_action=pano&pano=AkouGu72W_yp2EVcxWvhQQ&heading=74&pitch=23), [Sderot Jerusalem](https://www.google.com/maps/@?api=1&map_action=pano&pano=BCLOf8mLC8Q2EVjto9j92g&heading=174&pitch=17), [HaTefutzot](https://www.google.com/maps/@?api=1&map_action=pano&pano=k-R52ndPv0rWq5LHewMVTA&heading=310&pitch=38) and [22 Tabenkin](https://www.google.com/maps/@?api=1&map_action=pano&pano=IA808KMOTtCezf6SXq5SGQ&heading=0&pitch=18).

The models approximate colors, bay widths, partially hidden floors and shop use. Businesses are fictional. Some buildings share a map outline and redevelopment may postdate the observations. No Street View imagery is shipped or fetched by the game.

## Updating the data

The game reads the bundled file locally. Playing and building the game require no Overpass connection. To regenerate the pack, save the result of this query from [Overpass Turbo](https://overpass-turbo.eu/) as raw JSON.

```overpass
[out:json][timeout:85][bbox:32.0430,34.8073,32.0764,34.8449];
(
  way[highway];
  way[building];
  way[leisure~"^(park|garden|playground|pitch)$"];
  way[landuse~"^(grass|recreation_ground)$"];
  way[natural=wood];
);
out tags geom;
```

Run the importer from the repository root using Python 3 with Shapely 2, NumPy and mapbox-earcut installed.

```sh
python3 map/import.py city.json
node --test test/districts.test.js
```

The output is gzip-compressed UTF-8 JSON. The importer clips the extract around the original core and preserves junction vertices for the renderer. It removes isolated roads, avoids placing street furniture across entrances and uses a fixed seed for the remaining scenery. A newer extract may shift the time trial gates relative to the road, change the number of landmarks or alter the connections. Check all three new courses and verify the new landing points after updating the data.

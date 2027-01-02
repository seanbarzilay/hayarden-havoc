// Google Street View capture dates and camera directions below. Matches to
// OSM ways, outward bearings, paint, bay widths and use are visual estimates.
// Retain mapped heights for the 8+ storey buildings except 212787908.
// Other counts estimate visible levels including open ground floors.
export const park = {
  // HaMaavak and Rabin, August 2022. Pale ribbed stone, stacked glass rails.
  // The corner and southern towers are visible looking east and southeast.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=pS0enJxQMTincN_8bVwVXg&heading=70&pitch=37&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=pS0enJxQMTincN_8bVwVXg&heading=125&pitch=27&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=UVWj4xZrtaV52zaw43oktg&heading=190&pitch=39&fov=90
  538178032: { floors: 18, color: 0xe1d8c9, style: 'tower', front: 273, shop: false, bay: 3.6 },
  538178031: { floors: 18, color: 0xe5dac7, style: 'tower', front: 313, shop: false, bay: 3.6 },
  538178033: { floors: 18, color: 0xdfd4c3, style: 'tower', front: 41, shop: false, bay: 3.5 },

  // Givatayim Mall, August 2022. Metal screens, stone and long strips of glass.
  // Five levels approximate the facade height, including the high parapet.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=UVWj4xZrtaV52zaw43oktg&heading=25&pitch=20&fov=90
  157464152: { floors: 5, color: 0xcbc7bc, style: 'shops', front: 162, shop: true, bay: 6 },

  // HaMaavak, August 2022. Twin balcony stacks across the side street
  // from the brown gable and the red tiled house just south of it.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=9bqEgJvQhqMdEtOHMnPxaw&heading=247&pitch=18&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=9bqEgJvQhqMdEtOHMnPxaw&heading=202&pitch=13&fov=90
  322957647: { floors: 8, color: 0xd9d3c4, style: 'glass', front: 104, shop: false, bay: 3.6 },
  292682603: { floors: 2, color: 0xb69a7c, style: 'house', front: 73, shop: false, bay: 3.9 },
  292682522: { floors: 2, color: 0xd4ac8c, style: 'house', front: 68, shop: false, bay: 3.7 },

  // HaMaavak, July 2022. Flat two-storey corner home at the crossing.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xvg8hBxaPBao9wsKggOHyQ&heading=250&pitch=15&fov=90
  292211997: { floors: 2, color: 0xdbd7cd, style: 'plain', front: 70, shop: false, bay: 4.4 },

  // HaMaavak, July 2022. Low white frontage behind a hedge, then a
  // brown tile gable and a flat upper storey behind the garden wall.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=JpkgDicoJjVFwBD1RqGkrg&heading=272&pitch=13&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=V9PaDVcGjUccl_iPG1DTyg&heading=300&pitch=8&fov=90
  292682757: { floors: 1, color: 0xe3dfd4, style: 'plain', front: 84, shop: false, bay: 3.7 },
  292682755: { floors: 2, color: 0xbe9c82, style: 'house', front: 87, shop: false, bay: 3.8 },
  292682743: { floors: 2, color: 0xe6ded1, style: 'plain', front: 86, shop: false, bay: 3.4 },

  // HaHistadrut, August 2022. Sand plaster on open columns. The two
  // southern blocks have dark horizontal bands and screened stairs.
  // Use the captured buildings where the pack still has these footprints.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Eul5iPofl_H2kZ6vuNDzsA&heading=90&pitch=15&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=jpOz10bQt6ShPuQU8bguGQ&heading=88&pitch=11&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Z0QFY7RLdaSYRAGPH-mbjQ&heading=70&pitch=14&fov=90
  212787931: { floors: 5, color: 0xd1b998, style: 'plain', front: 270, shop: false, bay: 3.5 },
  212787935: { floors: 5, color: 0xc4ae96, style: 'slab', front: 269, shop: false, bay: 4.1 },
  212787927: { floors: 5, color: 0xc7b499, style: 'slab', front: 260, shop: false, bay: 4.1 },

  // Opposite, August 2022. Beige stone, inset enclosed balconies.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=jpOz10bQt6ShPuQU8bguGQ&heading=310&pitch=23&fov=90
  538179139: { floors: 8, color: 0xdabfa1, style: 'shutter', front: 91, shop: false, bay: 3.2 },

  // HaHistadrut, August 2022. Low supermarket with a continuous canopy
  // and an apartment block with glazed central bays just north of it.
  // Two storeys approximate the tall single retail volume.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=aPHTk6tYeZnlI93FXdKuVg&heading=61&pitch=11&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=aPHTk6tYeZnlI93FXdKuVg&heading=14&pitch=12&fov=90
  212787915: { floors: 2, color: 0xb7a18f, style: 'shops', front: 262, shop: true, bay: 5.3 },
  212787908: { floors: 9, color: 0xe2dbce, style: 'shutter', front: 215, shop: false, bay: 3.5 },

  // Rabin, August 2022. Tall white piers flanking blue-green glazing.
  // The stepped tower further east is visible beyond the retaining wall.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=woOW2nlPlv6Tl-PfzvUT5w&heading=36&pitch=37&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=woOW2nlPlv6Tl-PfzvUT5w&heading=60&pitch=36&fov=90
  538192837: { floors: 31, color: 0xe4e1da, style: 'tower', front: 188, shop: false, bay: 3.4 },
  538203373: { floors: 16, color: 0xded7ca, style: 'tower', front: 153, shop: false, bay: 3.8 },

  // Shim'on Ben Tsvi, July 2022. West to east behind the mall. Broad
  // wraparound rails, rounded balconies, then two recessed balcony stacks.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=azvkFQUilqKaAfcC2axQvw&heading=237&pitch=28&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=azvkFQUilqKaAfcC2axQvw&heading=125&pitch=30&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=JvXI4UD7U2KdKahPQ_L98g&heading=172&pitch=35&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=HFL_Kh5ghCUO9nC4jCGmNw&heading=174&pitch=36&fov=90
  167162869: { floors: 13, color: 0xd6ccbb, style: 'glass', front: 1, shop: false, bay: 4.1 },
  167162881: { floors: 13, color: 0xebe6db, style: 'tower', front: 0, shop: false, bay: 3.5 },
  167162878: { floors: 15, color: 0xe1dcd0, style: 'tower', front: 359, shop: false, bay: 3.9 },
  538185536: { floors: 18, color: 0xded8c9, style: 'tower', front: 5, shop: false, bay: 3.9 },

  // Park edge, July 2022. White rounded tower to the south. Long
  // terraces and narrower paired balconies face south across the street.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=s3ag0tpJEnXT7teo6q7qMw&heading=160&pitch=23&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=s3ag0tpJEnXT7teo6q7qMw&heading=27&pitch=20&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=FttGRR4EPp0sPKCkHRbv5Q&heading=15&pitch=23&fov=90
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=lUaoN7PBHW5TW1ANXV7JOg&heading=348&pitch=23&fov=90
  538185538: { floors: 16, color: 0xe9e5dc, style: 'tower', front: 0, shop: false, bay: 3.6 },
  538204831: { floors: 9, color: 0xe6dfd2, style: 'slab', front: 180, shop: false, bay: 4.2 },
  538204826: { floors: 9, color: 0xded2bd, style: 'glass', front: 180, shop: false, bay: 3.9 },
  538204824: { floors: 9, color: 0xe3ded4, style: 'glass', front: 180, shop: false, bay: 3.2 },
  538204822: { floors: 9, color: 0xe9e4d9, style: 'glass', front: 181, shop: false, bay: 3.1 },
  538204821: { floors: 9, color: 0xe2dace, style: 'glass', front: 181, shop: false, bay: 3.2 },
};

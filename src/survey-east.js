// Google Street View, August 2022. Notes describe visible features.
// Footprint matches and outward bearings are inferred from districts.pack.
// Colours, bay widths and partly hidden heights are estimates. Floors include
// open parking, and shop:false means no visible shopfront on the street side.
export const east = {
  // HaTefutzot
  // No. 78, red tile over an enclosed upper balcony and the entry.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=MPEChQpEUgTniNjwcQ-LaQ&heading=114&pitch=21
  1479875547: { floors: 2, color: 0xc3a88a, style: 'house', front: 293, shop: false, bay: 3.4 },
  // No. 80, tall narrow windows and a recessed top floor under red eaves.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=wTkH415ePt8Ao5TKnpKJLA&heading=109&pitch=15
  349297889: { floors: 3, color: 0xd4b78e, style: 'house', front: 293, shop: false, bay: 2.8 },
  // No. 82, stepped white parapets above two visible levels.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Y0uzoxC4Z4jWCaCKSPY-6g&heading=90&pitch=14
  349297983: { floors: 2, color: 0xf1ebe6, style: 'plain', front: 293, shop: false, bay: 3.4 },
  // Five projecting glass balconies beside a dark recessed strip, open base.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=k-R52ndPv0rWq5LHewMVTA&heading=310&pitch=38
  349298099: { floors: 6, color: 0xe8e3da, style: 'glass', front: 117, shop: false, bay: 4.7 },
  // Low tiled eaves, coarse plaster and a small rooftop addition.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=bvrAZFGri0MCub1MSDzWFg&heading=292&pitch=10
  349297725: { floors: 2, color: 0xcfb89f, style: 'house', front: 117, shop: false, bay: 3.4 },
  // Shuttered bays over open parking. Tree cover obscures the upper level.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=MPEChQpEUgTniNjwcQ-LaQ&heading=313&pitch=20
  349298026: { floors: 4, color: 0xccbaa1, style: 'shutter', front: 117, shop: false, bay: 3.6 },
  // Tiled porch beside the bus shelter, long glazed upper bay.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=ep2cnH3GdjvJCHiCUilqdA&heading=302&pitch=9
  349298092: { floors: 2, color: 0xc2a88a, style: 'house', front: 114, shop: false, bay: 3.3 },

  // HaHagana
  // Left, staggered peach balcony fronts. Right, stacked glass rails and roof frame.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=AYihiamEFy-Ub14PayLtkg&heading=215&pitch=24
  348748605: { floors: 6, color: 0xdfcfb7, style: 'slab', front: 25, shop: false, bay: 3.7 },
  348748745: { floors: 7, color: 0xebe3d1, style: 'glass', front: 22, shop: false, bay: 4.3 },
  // Charcoal walls, white shutters, roof terrace with a light canopy.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=DCO3rApPFgJtzw79NFZ10w&heading=13&pitch=14
  349297739: { floors: 2, color: 0x515459, style: 'plain', front: 207, shop: false, bay: 3.2 },
  // Cream and sand, exterior stair, partial gabled attic.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=zMe4avMMGoj7P511D1NDVA&heading=38&pitch=14
  349298105: { floors: 2, color: 0xe4cfb4, style: 'house', front: 207, shop: false, bay: 3.4 },
  // White walls with tiled gables and awnings, counting the attic level.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=wuBCszxdBpYBqZTesON0JQ&heading=12&pitch=14
  349298141: { floors: 3, color: 0xeee6d8, style: 'house', front: 207, shop: false, bay: 3.6 },
  // Flat roof, barred upper window, shallow walled porch.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=zMe4avMMGoj7P511D1NDVA&heading=190&pitch=14
  349298008: { floors: 2, color: 0xd8d3c9, style: 'plain', front: 26, shop: false, bay: 3.7 },
  // Pale pink trim along the low flat-roofed corner house.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=wuBCszxdBpYBqZTesON0JQ&heading=211&pitch=14
  349297924: { floors: 2, color: 0xe8ded6, style: 'plain', front: 26, shop: false, bay: 3.4 },
  // Stone hall with tall arched windows. Two levels approximate its double height.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=e0OKtVYHVnImPQEE6GUWMw&heading=235&pitch=10
  349298135: { floors: 2, color: 0xd1b18a, style: 'plain', front: 26, shop: false, bay: 2.6 },

  // Kehilot Yaakov
  // Three floors of arched balcony openings, base obscured by shrubs.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=EGf3jFE8WzEowyEVXJtAog&heading=105&pitch=24
  355176300: { floors: 4, color: 0xcab497, style: 'slab', front: 285, shop: false, bay: 3.7 },
  // Pale stone end wall, four tiers of enclosed balconies over parking.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=3_nK2pm9GiPhuxHEbEGVgQ&heading=105&pitch=26
  355176278: { floors: 5, color: 0xd8c4a5, style: 'shutter', front: 285, shop: false, bay: 3.6 },
  // Central barred balconies, open parking and a partial rooftop level.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=3_nK2pm9GiPhuxHEbEGVgQ&heading=285&pitch=22
  355176248: { floors: 5, color: 0xcbb8a0, style: 'shutter', front: 105, shop: false, bay: 3.3 },
  // No. 48, rounded white stairwell with pink bands and a sand-coloured wall.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=PLTDmdpzLoxifdM-AlvJYg&heading=293&pitch=32
  355176262: { floors: 5, color: 0xe6d9cd, style: 'plain', front: 105, shop: false, bay: 3.5 },
  // Two narrow vertical recesses, three window rows above open parking.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=J87BL461_kNSQdcU234caw&heading=105&pitch=22
  355176292: { floors: 4, color: 0xbea583, style: 'plain', front: 285, shop: false, bay: 3.1 },
  // Offset enclosed balconies and a palm against the stone end wall.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=J87BL461_kNSQdcU234caw&heading=285&pitch=24
  355176249: { floors: 4, color: 0xd1bb9d, style: 'shutter', front: 105, shop: false, bay: 3.4 },
  // No. 47, four stacked enclosed balconies above an open ground level.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=auuV2bEnYHhg-n0qUYspzw&heading=105&pitch=24
  355176275: { floors: 5, color: 0xd7c09f, style: 'shutter', front: 285, shop: false, bay: 3.5 },
  // No. 54, white rusticated stone, four window rows over a recessed base.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=auuV2bEnYHhg-n0qUYspzw&heading=285&pitch=36
  355176231: { floors: 5, color: 0xeee8dc, style: 'plain', front: 105, shop: false, bay: 3.4 },
  // No. 42, pale cladding and a stepped top floor over the projecting bays.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=EGf3jFE8WzEowyEVXJtAog&heading=280&pitch=22
  355176270: { floors: 6, color: 0xe1dbd0, style: 'plain', front: 105, shop: false, bay: 3.7 },
};

// Givatayim, Google Street View, July 2022. Each link faces the observed
// frontage. Floors include the ground or open parking level, excluding
// rooftop pergolas. Shop use and visible storeys reflect that capture.
// Matches to OSM ways, wall bearings (outward from north), palette,
// style and bay spacing in metres are inferred from the views and pack.
export const west = {
  // Weizmann
  // Sand plaster with glazed corner bays above awnings.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=6wrZowVlRIYstc5UoGlIDg&heading=90&pitch=17&fov=96
  167164881: { floors: 4, color: 0xcbb697, style: 'shutter', front: 268, shop: true, bay: 4.6 },
  // Salmon corner block with shops under projecting end bays.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Kx3ptAuset-daXSC5vMvLA&heading=90&pitch=17&fov=96
  194845168: { floors: 4, color: 0xcb9076, style: 'shutter', front: 266, shop: true, bay: 4.5 },
  // Grey horizontal bands above green shop signs.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=XXfv98-Fjmbgwh4KeaA9iA&heading=90&pitch=17&fov=96
  194845136: { floors: 4, color: 0xb3b6b3, style: 'slab', front: 269, shop: true, bay: 4.2 },
  // Sage panels and peach centre pier over shops.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=fT4L-NCozSfFFxrn4PaNhg&heading=72&pitch=17&fov=96
  194845249: { floors: 4, color: 0xd4cbb1, style: 'shutter', front: 271, shop: true, bay: 4.5 },
  // Continuous white shutters above the red Mini Max frontage.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=wlqdfdUztRYI1itpBCuOHw&heading=85&pitch=17&fov=96
  194845183: { floors: 4, color: 0xc7b699, style: 'shutter', front: 268, shop: true, bay: 3.7 },
  // Patterned tan spandrels over awnings.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=oT2p1uGAUiGWVRh2DJ5UwA&heading=90&pitch=25&fov=96
  222528065: { floors: 4, color: 0xd4c0a6, style: 'shutter', front: 271, shop: true, bay: 3.2 },
  // Narrow solid end bay and shutters over the cafe.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=inB4CYjTCmLGmzNYLapldw&heading=90&pitch=23&fov=96
  222528079: { floors: 4, color: 0xdfceb2, style: 'shutter', front: 273, shop: true, bay: 3.6 },

  // Sheinkin
  // Grey bands and enclosed balconies above recessed entry.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Fe3R7sOdsgJgw1vJ5HV2Eg&heading=0&pitch=17&fov=96
  194845216: { floors: 4, color: 0xc3bfb2, style: 'shutter', front: 183, shop: false, bay: 3.4 },
  // Three glazed rows above a hedge and open base.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=IG5eqhFJznQjDCDEraviIQ&heading=0&pitch=17&fov=96
  194845294: { floors: 4, color: 0xd1c3a9, style: 'shutter', front: 182, shop: false, bay: 3.5 },
  // Weathered tan panels and a recessed ground entrance.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=RaJsgjUzapgQ3rICbMAT8Q&heading=28&pitch=17&fov=96
  194845122: { floors: 4, color: 0xc3b49f, style: 'shutter', front: 181, shop: false, bay: 3.5 },
  // Four rows of rust-coloured bands over pilotis.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=1TWyDLD6lzldWChax-qSNQ&heading=345&pitch=24&fov=96
  194845290: { floors: 5, color: 0xc99e86, style: 'shutter', front: 183, shop: false, bay: 4.0 },
  // Four rows of white shutters with pale green rails.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=cvWQZdv4ISCG65vMNy-PHQ&heading=9&pitch=17&fov=96
  194845085: { floors: 5, color: 0xbdc5c4, style: 'shutter', front: 182, shop: false, bay: 3.3 },
  // Central glazed stack above three awnings.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=nKwWpo4lF0wMR_9jA1teqA&heading=0&pitch=17&fov=96
  194845181: { floors: 4, color: 0xd7c3a4, style: 'shutter', front: 183, shop: true, bay: 4.1 },
  // Four enclosed rows over parking.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=3dimIB_fJTKVa-AFYU_3Pw&heading=0&pitch=17&fov=96
  194845242: { floors: 5, color: 0xc4b5a3, style: 'shutter', front: 183, shop: false, bay: 3.2 },
  // Paired end bays above salon awnings.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=zTPbBbPbS0Y3EucK60-4rA&heading=0&pitch=30&fov=96
  194845250: { floors: 4, color: 0xdbcfb8, style: 'shutter', front: 183, shop: true, bay: 4.2 },
  // Two residential rows above dark and white shopfronts.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Fe3R7sOdsgJgw1vJ5HV2Eg&heading=180&pitch=17&fov=96
  194845302: { floors: 3, color: 0xc5b399, style: 'shutter', front: 1, shop: true, bay: 4.1 },
  // Long low commercial frontage with an open balcony at one end.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=k26qT91tORmSmg2E94Vnyw&heading=160&pitch=19&fov=96
  194845099: { floors: 2, color: 0xcfbda9, style: 'shops', front: 3, shop: true, bay: 4.4 },
  // Tall narrow stack of glass balconies. Upper count estimated.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=3dimIB_fJTKVa-AFYU_3Pw&heading=180&pitch=39&fov=96
  194845083: { floors: 6, color: 0xede9df, style: 'glass', front: 0, shop: false, bay: 4.7 },

  // Zahal
  // Tan walls and green balcony rails above a low base.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=2t3qH6DymJSMhEicWbobSg&heading=0&pitch=17&fov=96
  222528104: { floors: 3, color: 0xcdb18e, style: 'shutter', front: 182, shop: false, bay: 4.3 },
  // Two enclosed rows, recessed parking and hedge.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Rl_haCGv-OhpEUTj0N2Egw&heading=0&pitch=17&fov=96
  222528112: { floors: 3, color: 0xd6d1c1, style: 'shutter', front: 181, shop: false, bay: 4.1 },
  // Wide dark-edged glass balconies above a brick base.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=od_u7b3MGQyBBVh1vh1O8A&heading=165&pitch=30&fov=96
  323142478: { floors: 6, color: 0xe1ded6, style: 'glass', front: 2, shop: false, bay: 5.1 },
  // Low buff building with screened bays behind palms.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Hn-LcNGSQS_v6SBkkegl4g&heading=180&pitch=17&fov=96
  323142301: { floors: 2, color: 0xd3bd9e, style: 'shutter', front: 2, shop: false, bay: 4.0 },
  // Two continuous shuttered bands above a carport.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Zv8PH-CJpckgUYBeI3IEJg&heading=200&pitch=17&fov=96
  323142257: { floors: 3, color: 0xdbddd9, style: 'shutter', front: 2, shop: false, bay: 4.3 },
  // Twin balcony stacks either side of a dark vertical strip.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Rl_haCGv-OhpEUTj0N2Egw&heading=180&pitch=35&fov=96
  323142486: { floors: 6, color: 0xe5e1da, style: 'glass', front: 2, shop: false, bay: 4.8 },

  // Arlosoroff
  // Paired projecting glass balconies around a stone spine.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=qwWVW062iz2P64aUeGw8MA&heading=0&pitch=38&fov=96
  323142134: { floors: 6, color: 0xe8e5dd, style: 'glass', front: 182, shop: false, bay: 5.3 },
  // Pink horizontal bands, white rails and a narrow window stack.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=vj5fSR1oHNPdGTjgSKjkNA&heading=0&pitch=27&fov=96
  323142178: { floors: 4, color: 0xdccfc2, style: 'slab', front: 182, shop: false, bay: 4.2 },
  // Vertically scored white walls, shallow ledges and roof pergola.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=bcZs3TUM566ft17PgSuyhA&heading=0&pitch=27&fov=96
  323141897: { floors: 4, color: 0xe4e1d8, style: 'plain', front: 182, shop: false, bay: 3.6 },
  // White-framed rail balconies on sand render.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=w2JRoyFWMW_YfTQHV7P9TQ&heading=325&pitch=36&fov=96
  323142133: { floors: 4, color: 0xd3bea5, style: 'slab', front: 182, shop: false, bay: 4.4 },
  // White walls and projecting cream planter boxes.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=iAWaSM22ulXJjU8lAXnBGA&heading=0&pitch=36&fov=96
  323142261: { floors: 4, color: 0xece8dd, style: 'plain', front: 182, shop: false, bay: 4.2 },
  // Sand render with deep window surrounds over a lobby.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Ry5tpe6EjVZHcdwHdbf3bw&heading=0&pitch=38&fov=96
  323142591: { floors: 4, color: 0xd4bda6, style: 'plain', front: 182, shop: false, bay: 3.7 },

  // HaMaayan
  // White frame with dark grey balcony bands. Base height estimated.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=IQmuRpd7tQiokwDBHzMiMw&heading=0&pitch=33&fov=96
  323142167: { floors: 7, color: 0xe3e4df, style: 'glass', front: 182, shop: false, bay: 4.7 },
  // Single stack beside wood-toned cladding. Upper count estimated.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=uxal0mf3Ygl33tSoHOG56w&heading=304&pitch=30&fov=96
  323142040: { floors: 7, color: 0xe5e3dc, style: 'glass', front: 182, shop: false, bay: 4.7 },
  // Three rows of glazing with thin rails over parking.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=IQmuRpd7tQiokwDBHzMiMw&heading=180&pitch=17&fov=96
  323141915: { floors: 4, color: 0xcbbba0, style: 'shutter', front: 2, shop: false, bay: 3.6 },
  // Brown cladding and paired glass bays with a recessed upper section.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=edXhx0uckqKkcIveLFq5-w&heading=186&pitch=42&fov=96
  323142267: { floors: 7, color: 0xaa846c, style: 'glass', front: 2, shop: false, bay: 4.6 },
  // Rounded cream balconies behind a palm, approximated with bands.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=OxK6ZveC8J8vkk_gtCN9bw&heading=180&pitch=17&fov=96
  323142210: { floors: 4, color: 0xf0e7d5, style: 'slab', front: 2, shop: false, bay: 4.8 },
  // Speckled tan panels flanking three rows of shutters.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=uxal0mf3Ygl33tSoHOG56w&heading=180&pitch=17&fov=96
  323142244: { floors: 4, color: 0xd5c5a6, style: 'shutter', front: 2, shop: false, bay: 3.6 },
  // Full-width shutters above open parking.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=8fRki__sPNRTIqRakw8hUg&heading=180&pitch=17&fov=96
  323141867: { floors: 4, color: 0xe0d6c5, style: 'shutter', front: 2, shop: false, bay: 3.3 },
  // Pale glazed bands and slender rails over a driveway.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=26wBhlKxMRzAHCFD8ZlfTw&heading=180&pitch=17&fov=96
  323142368: { floors: 4, color: 0xe3ded1, style: 'shutter', front: 2, shop: false, bay: 3.1 },
};

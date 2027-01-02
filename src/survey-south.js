// August 2022 Street View. Colours, bay widths and obscured floors are
// estimates. Some outlines group several adjoining homes into one building.
export const south = {
  // 22 Tabenkin, deep square concrete frame, staggered balconies.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=IA808KMOTtCezf6SXq5SGQ&heading=0&pitch=18
  292683576: { floors:6, color:0xe4d6bc, style:"frame", front:164, shop:false, bay:3.5 },
  292683599: { color:0xede4d1, style:"glass", front:164, shop:false, bay:3.6 },
  // The opposite side has matching balconies flanking a white central bay.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=IA808KMOTtCezf6SXq5SGQ&heading=180&pitch=18
  292683585: { color:0xe4e3da, style:"glass", front:342, shop:false, bay:3.3, trim:0x777674 },
  292683580: { color:0xf1e7d9, style:"shutter", front:342, shop:false, bay:3.1 },
  // 22 HaMe'a Ve'ehad, low attached homes, white stucco and narrow openings.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=6QBa1akJ6GalzBleGrBAkA&heading=0&pitch=10
  349690088: { floors:2, color:0xeae8e3, style:"plain", front:198, shop:false, bay:2.8 },
  349684782: { floors:2, color:0xe4d4bd, style:"house", front:118, shop:false, bay:3 },
  // 38 Giv'ati, tiled eaves interspersed with white and charcoal renovations.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=YXQUngoy8hayYXYow-Y-vg&heading=225&pitch=9
  349690194: { floors:3, color:0xf0eae1, style:"plain", front:118, shop:false, trim:0x414046 },
  349690839: { floors:2, color:0xd7c6b1, style:"house", front:298, shop:false, bay:3.8 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=YXQUngoy8hayYXYow-Y-vg&heading=60&pitch=7
  349690111: { floors:2, color:0xd7c5ac, style:"house", front:118, shop:false },
  349690101: { floors:3, color:0xebebe8, style:"plain", front:118, shop:false, trim:0x535558 },
};

// Google Street View, August 2022 except where marked July. Floors count
// visible levels including shops or open parking, excluding roof terraces.
// Footprint matches, outward wall bearings, colours and bay widths are
// estimates from the panoramas and districts.pack. No imagery is loaded.
export const central = {
  // Ben Gurion, east side, from the bus stop south past HaRekhasim.
  // Two rows of shuttered bays above a recessed ground floor.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=nJS0klDKhj2gQg77bkOKrA&heading=66&pitch=12
  334978701: { floors: 3, color: 0xe7d7c0, style: 'shutter', front: 273, shop: false, bay: 4.3 },
  // Six glass balcony levels over parking, with a full-width top balcony.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=AkouGu72W_yp2EVcxWvhQQ&heading=74&pitch=23
  334978744: { floors: 7, color: 0xeee4d1, style: 'glass', front: 273, shop: false, bay: 5.3 },
  // The low red-tiled house between the glass block and Yad Shalom.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=lWnBXxQErOM-WxNtOMJt6A&heading=80&pitch=10
  334978750: { floors: 2, color: 0xeadcc7, style: 'house', front: 273, shop: false },
  // White paired shutter banks, thin metal rails, open car bays below.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=YG-zGX34PFyr5B8eBuw8yw&heading=90&pitch=18
  335396838: { floors: 4, color: 0xf1eee6, style: 'shutter', front: 274, shop: false, bay: 5.5 },

  // Ben Gurion, west side. Sand-coloured corner with small windows beside
  // a cool white block with grey inset panels and shuttered corners.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=ggfI4e-e3FogZWBVQVtFiQ&heading=285&pitch=16
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=9-GfJaLvmVQCkfmRMm5sJw&heading=268&pitch=16
  222530594: { floors: 4, color: 0xdac6ac, style: 'plain', front: 92, shop: false, bay: 3.6 },
  222530584: { floors: 4, color: 0xe0e2df, style: 'shutter', front: 91, shop: false, bay: 3.8 },

  // Ben Gurion map marker. Low, flat-roofed homes on both sides. Ground
  // levels and residential use inferred where hedges and fences intervene.
  // West, 224 behind the trees and the peach balcony next door.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=qpdXRLWNjJtai946GIa0GQ&heading=287&pitch=13
  323142493: { floors: 2, color: 0xdad1bc, style: 'plain', front: 106, shop: false },
  323142446: { floors: 2, color: 0xe1c6a7, style: 'shutter', front: 108, shop: false, bay: 4.7 },
  // East, shuttered projecting bays behind a blue fence, July 2022.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=bvAyEuE9jPKsiQZVilVtMw&heading=108&pitch=18
  335629422: { floors: 2, color: 0xd5c6ad, style: 'shutter', front: 285, shop: false, bay: 4.4 },

  // HaRekhasim at Uziel. Northwest, tall beige end wall above retail.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xpGI1edX8BP2uqDwpN-ZpQ&heading=317&pitch=20
  334756144: { floors: 7, color: 0xd1bca6, style: 'plain', front: 92, shop: true, bay: 3.6 },
  // Northeast, pale plaster with two upper rows of enclosed balconies.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xRSCywx5G4hbl52bLuXqaw&heading=51&pitch=23
  334756461: { floors: 3, color: 0xe1cdb1, style: 'shutter', front: 182, shop: false, bay: 4.5 },
  // Southeast, ochre wraparound shutters above the shop facing Uziel.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xpGI1edX8BP2uqDwpN-ZpQ&heading=131&pitch=10
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xRSCywx5G4hbl52bLuXqaw&heading=141&pitch=19
  334755983: { floors: 3, color: 0xba9975, style: 'shutter', front: 272, shop: true, bay: 4.3 },
  // Southwest, white stepped block over awnings. Five levels approximate
  // the shorter corner and taller railed wing on this single footprint.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xpGI1edX8BP2uqDwpN-ZpQ&heading=211&pitch=21
  334978712: { floors: 5, color: 0xece8df, style: 'slab', front: 3, shop: true, bay: 3.7 },

  // HaMeri, west side, July 2022. Two window rows under shallow tiles.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xgHAnW-MrJTwgaMeXbJeCw&heading=270&pitch=15
  323142032: { floors: 2, color: 0xdccfbe, style: 'house', front: 101, shop: false },
  // Gideon and Yosef Zvi. Roof forms visible, heights estimated behind
  // garden walls. Gideon has an upper dormer, Yosef Zvi a low hipped roof.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=j39UJull4sL7mFVbvmP5DA&heading=180&pitch=18
  336914842: { floors: 2, color: 0xd5b8a0, style: 'house', front: 0, shop: false },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=bTjd6L2xJ1yZ48eNPH3P9w&heading=210&pitch=24
  336914938: { floors: 1, color: 0xddd6c7, style: 'house', front: 31, shop: false }
};

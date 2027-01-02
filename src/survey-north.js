// Google Street View, August 2022. Links face the observed buildings.
// Floor estimates include the ground level, even under raised apartments.
// The seed matches and outward bearings come from the packed footprints.
// Colours, bay widths and style choices approximate the visible facades.
// shop:false means no storefront was evident from the street.
export const north = {
  // Sderot Jerusalem, south side from west to east. Treat the staggered
  // halves of each of the first three buildings as one three-level block.
  // White shutters over a recessed entrance at the top of the steps.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=zG7acVT0HI1VSjGHK5lbvg&heading=174&pitch=17
  334756549: { floors: 3, color: 0xcbbda6, style: 'shutter', front: 355, shop: false, bay: 4.1 },
  // Two projecting, railing-fronted ends with a lower centre behind palms.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=BCLOf8mLC8Q2EVjto9j92g&heading=174&pitch=17
  334756221: { floors: 3, color: 0xd2c5af, style: 'shutter', front: 355, shop: false, bay: 3.6 },
  // Ochre walls and russet strips below the balcony enclosures.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Va2zWLM_osbWGxxcx0jNhA&heading=174&pitch=10
  334756649: { floors: 3, color: 0xd8bd91, style: 'shutter', front: 355, shop: false, bay: 4 },
  // Five rows of long open balconies and dark windows above parking.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=secHbwbvLYcaf9JiX1yRbA&heading=176&pitch=24
  334756539: { floors: 6, color: 0xe4e3dd, style: 'slab', front: 355, shop: false, bay: 4.4 },

  // Opposite the palms, peach plaster and white enclosed balconies.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=BCLOf8mLC8Q2EVjto9j92g&heading=355&pitch=12
  334756522: { floors: 3, color: 0xd7ab8a, style: 'shutter', front: 175, shop: false, bay: 4.1 },

  // Jerusalem / Hazon Ish corner. Alternating open balconies facing north.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=b5m9FECjIbxuM-E1v_YgeA&heading=180&pitch=19
  348398795: { floors: 5, color: 0xe2ded3, style: 'slab', front: 0, shop: false, bay: 3.9 },
  // West side of Hazon Ish. Pale grey bands on both blocks, open rails
  // on the first and a stack of shuttered balconies on the second.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=qeVC8Y3IoYlo8r_rnOrcCg&heading=270&pitch=18
  348398786: { floors: 5, color: 0xe6e5dc, style: 'slab', front: 91, shop: false, bay: 3.7 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=5enoe-DhH_aLk3R58bycvg&heading=271&pitch=22
  348398787: { floors: 5, color: 0xe0e1dc, style: 'shutter', front: 91, shop: false, bay: 3.4 },

  // Dereh Negba, south side. Low, weathered cream wings behind a wall,
  // then six rows of inset balconies over a closed grey base.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=NldmCpQnZkCAGquDMe_sIQ&heading=185&pitch=12
  348397870: { floors: 2, color: 0xdcc4a1, style: 'shutter', front: 4, shop: false, bay: 3.7 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=pfwLOLjoCBnSqqEtTsCzZg&heading=184&pitch=19
  348397936: { floors: 7, color: 0x969da2, style: 'slab', front: 4, shop: false, bay: 4 },

  // North side, west to east. Shuttered lower porch, rough tan walls
  // with striped awnings, then a long enclosed upper porch. The hedge
  // hides the last ground floor, so residential use there is inferred.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Hu5s5XrSc4t5x2-rRh3-Kg&heading=4&pitch=7
  348397935: { floors: 2, color: 0xd2b184, style: 'shutter', front: 184, shop: false, bay: 3.5 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=GIEKpg7LXSrGrrTL0lADUA&heading=4&pitch=9
  348397899: { floors: 2, color: 0xc7aa86, style: 'plain', front: 184, shop: false, bay: 3.2 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=pfwLOLjoCBnSqqEtTsCzZg&heading=5&pitch=8
  348397887: { floors: 2, color: 0xd5bc9b, style: 'shutter', front: 184, shop: false, bay: 3.4 },

  // David Park. Retain pack heights for the towers. Only the upper
  // elevations are clear. Fronts face the nearest street by inference.
  // South edge along Rimlet, square recesses and a pair of white towers
  // with curved balcony ends, seen behind the Negba homes above.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=bosxGRMIwD8owxtnRaljvA&heading=350&pitch=22
  508684882: { color: 0xe8e2d7, style: 'tower', front: 185, shop: false, bay: 3.5 },
  508684881: { color: 0xeeeae1, style: 'tower', front: 130, shop: false, bay: 3.8 },
  508684880: { color: 0xeeeae1, style: 'tower', front: 134, shop: false, bay: 3.8 },
  // East edge along Yohanan Bader. Two cream towers with deep vertical
  // recesses, on the two round footprints, nearest to farthest from Hazon Ish.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=-POUaZrlUMraC0Sp5A06cQ&heading=260&pitch=25
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=dboEJc2RFO90j7oMeaWxSA&heading=245&pitch=24
  334756318: { color: 0xe6d5bc, style: 'tower', front: 45, shop: false, bay: 3 },
  508687031: { color: 0xe6d5bc, style: 'tower', front: 45, shop: false, bay: 3 },
};

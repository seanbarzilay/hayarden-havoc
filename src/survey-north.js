// Google Street View, August 2022 unless noted. Links face the buildings.
// Floor estimates include the ground level, even under raised apartments.
// The seed matches and outward bearings come from the packed footprints.
// Colours, bay widths and style choices approximate the visible facades.
// shop:false means no storefront was evident from the street.
export const north = {
  // Sderot Jerusalem, south side eastward from HaRoe. Dark tile bands
  // above a glazed shopfront, then ochre balcony boxes over shop awnings.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=TtJCd5jZ_SJM7p9k3JGR8w&heading=190&pitch=42
  334756637: { floors: 4, color: 0xbfac97, style: 'shutter', front: 2, shop: true, bay: 4.4, trim: 0x635450 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=5MQF3rmXe_3Stfy2Zn4SNg&heading=172&pitch=19
  334756203: { floors: 4, color: 0xd6c6b0, style: 'shutter', front: 2, shop: true, bay: 4.8, trim: 0xc48b47 },

  // Paired white shutter banks above a hedge, then two lower blocks
  // with glazed upper porches, the second beside the bus shelter.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=deSASR-3WIMAgKDupC9PNg&heading=179&pitch=19
  334755926: { floors: 4, color: 0xd7cdbc, style: 'shutter', front: 2, shop: false, bay: 4 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=7vDC8J0WcHYDA7vjVTknQA&heading=174&pitch=19
  334756230: { floors: 3, color: 0xc8bca9, style: 'shutter', front: 2, shop: false, bay: 3.8, trim: 0xa8937a },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=brsxduXoB2NUY95ZSdmacg&heading=182&pitch=19
  334755968: { floors: 3, color: 0xbba489, style: 'shutter', front: 2, shop: false, bay: 4.6 },

  // Red shop awning under a projecting glazed bay. Next door, dark
  // horizontal bands and roof pergolas above three rows of shutters.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=1scvXTX90e-RV-Mn8jplZA&heading=193&pitch=19
  334756605: { floors: 3, color: 0xd2b799, style: 'shutter', front: 2, shop: true, bay: 4.6 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Qge982CCkwxqlmLLYRdYzQ&heading=173&pitch=19
  334756165: { floors: 4, color: 0xc1a58e, style: 'shutter', front: 2, shop: false, bay: 4.2, trim: 0x886958 },

  // Low tan block with a recessed base, then three rows of white
  // shutters on pillars and a taller corner with open side balconies.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=bEZFXqdZiJ-iv1FmCvGOcQ&heading=186&pitch=19
  334756648: { floors: 3, color: 0xcbb294, style: 'shutter', front: 2, shop: false, bay: 4.6 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=dqfC3ZTzjr2qjBqCeaXiwA&heading=193&pitch=19
  334756233: { floors: 4, color: 0xded6c7, style: 'shutter', front: 2, shop: false, bay: 4.4 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=exBDbA8Ag9U4I2cEsxfvlg&heading=176&pitch=19
  334756487: { floors: 5, color: 0xd9d2c7, style: 'slab', front: 2, shop: false, bay: 3.3 },

  // North side, west to east. Cream balcony parapets step back above
  // the bus stop. Next door, two shuttered levels behind the trees.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=IitYS-vjRNV9moqsxZlBfw&heading=3&pitch=19
  334756387: { floors: 6, color: 0xebdcc7, style: 'slab', front: 182, shop: false, bay: 4 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=DRngoawAWKcAz57gdGbItg&heading=353&pitch=19
  334756193: { floors: 3, color: 0xdac7ad, style: 'shutter', front: 182, shop: false, bay: 3.8, trim: 0xb99978 },

  // Two broad fronts with three rows of louvres over open ground floors.
  // The second has a darker central panel and a roof railing.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=7hHUkpkK7ioABpdn0KBxKg&heading=354&pitch=19
  334756419: { floors: 4, color: 0xc7b59e, style: 'shutter', front: 182, shop: false, bay: 4 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=1scvXTX90e-RV-Mn8jplZA&heading=357&pitch=19
  334756662: { floors: 4, color: 0xd3bfaa, style: 'shutter', front: 182, shop: false, bay: 4.5, trim: 0xab9379 },
  // Ochre block with small punched windows and a tall white shutter panel.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=dqfC3ZTzjr2qjBqCeaXiwA&heading=12&pitch=19
  334755911: { floors: 4, color: 0xd8bb89, style: 'plain', front: 182, shop: false, bay: 4, trim: 0xf0ede2 },

  // Near Tirza. North, white bays over parking (February 2015).
  // South, two enclosed galleries above a hedge (October 2018).
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=nO7SZOd53eLPCLxPy-W1WA&heading=8&pitch=19
  334755980: { floors: 4, color: 0xe4dfd5, style: 'shutter', front: 182, shop: false, bay: 3.6 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Tz-GQ9dcktxJrSmWHi-2wQ&heading=186&pitch=19
  334756322: { floors: 3, color: 0xc9bda8, style: 'shutter', front: 2, shop: false, bay: 4.7 },

  // HaRoe, east side south from Sderot Jerusalem. Projecting pinkish
  // balcony boxes and a broad white shutter wall, both raised on columns.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=VKXUkKoe_OsuzaBF8sZjjg&heading=77&pitch=19
  334756472: { floors: 3, color: 0xd9c5b2, style: 'shutter', front: 272, shop: false, bay: 4.3, trim: 0xc6967c },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=e4wM1-ysld8HAyP-yW3eZg&heading=84&pitch=19
  334756216: { floors: 3, color: 0xd8c9b4, style: 'shutter', front: 272, shop: false, bay: 4.5 },
  // Single-storey tiled roof behind the picket fence, in front of the flats.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=en9dWu_GUPNvk9nSg40Zig&heading=109&pitch=19
  334756667: { floors: 1, color: 0xe8e4d8, style: 'house', front: 272, shop: false, bay: 3.4 },

  // Three rows of paired shutters over parking, then a lower white front
  // with black rails and a long, tree-shaded gallery behind a retaining wall.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=XblygeTg1RiU6WobeyX7wA&heading=92&pitch=19
  334755972: { floors: 4, color: 0xcfc5b2, style: 'shutter', front: 272, shop: false, bay: 4.5 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xAHjg2dfepAi35rrTBwWgg&heading=90&pitch=19
  334756377: { floors: 3, color: 0xe0d9cf, style: 'shutter', front: 272, shop: false, bay: 3.8 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=y8Wi27jhGhtBaGx_irh27Q&heading=96&pitch=19
  334756682: { floors: 3, color: 0xc8b89d, style: 'shutter', front: 272, shop: false, bay: 4.7 },

  // Enclosed corner balconies flanking a narrow centre. South of the
  // junction, peach bands over a grey base, then a taller sand-coloured
  // block with three recessed rows of white louvres.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=1BWr-HGKUT5diP67ZouX7Q&heading=84&pitch=19
  334756262: { floors: 3, color: 0xd1b696, style: 'shutter', front: 272, shop: false, bay: 4.2 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=Y7LkoCOV2RlUVQEIgZkyUg&heading=82&pitch=19
  334756218: { floors: 3, color: 0xd6b58e, style: 'shutter', front: 272, shop: false, bay: 3.5, trim: 0xbc875f },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=LKiEjGwH3k5bHw6Z_M_cgw&heading=89&pitch=19
  334978762: { floors: 4, color: 0xd5c2ab, style: 'shutter', front: 274, shop: false, bay: 4.6 },
  // The view across the junction shows seven glass balconies above parking.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=LKiEjGwH3k5bHw6Z_M_cgw&heading=134&pitch=25
  336917118: { floors: 8, color: 0xe6e4d9, style: 'glass', front: 273, shop: false, bay: 4.4, trim: 0xa89a7a },

  // Paired projections partly hidden by a hedge, then a flat parapet with
  // circular reliefs and a single shuttered level above an open porch.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=T1QqpdeTGIDc4cOMiGVb3Q&heading=80&pitch=19
  336916955: { floors: 3, color: 0xc9b59e, style: 'shutter', front: 273, shop: false, bay: 4.3 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=VfaVBmzpzehXgVszzSDEpg&heading=87&pitch=19
  336916976: { floors: 2, color: 0xe0d4be, style: 'plain', front: 273, shop: false, bay: 4.5 },
  // Broad weathered gallery and a staggered pair of wings above a tiled path.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=210OgAV4c32XmaEV-KSzjg&heading=84&pitch=19
  336917002: { floors: 3, color: 0xd0c4af, style: 'shutter', front: 273, shop: false, bay: 4.2 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=9RiUIaa_4mfmLD1jBC11Eg&heading=100&pitch=19
  336917044: { floors: 3, color: 0xc6ab8e, style: 'shutter', front: 273, shop: false, bay: 4.4 },
  // Thin black rails below overhanging eaves, then a glazed corner
  // over the open driveway beside the palm.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=5RyhGuJlqhQnPSpCzKXmJg&heading=99&pitch=19
  336917164: { floors: 3, color: 0xd4c2a8, style: 'shutter', front: 273, shop: false, bay: 3.7 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=XInuRXkGuBq1L_mXCptVTw&heading=95&pitch=19
  336916964: { floors: 3, color: 0xd2b28c, style: 'shutter', front: 273, shop: false, bay: 3.9 },

  // Meir Baal HaNess, north side eastward. Three related walk-ups with
  // pierced stair screens between shuttered wings. The last screen is pink.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=HE_4FfEI16vokP2uIlLzxQ&heading=345&pitch=19
  348398789: { floors: 4, color: 0xe3dcd0, style: 'shutter', front: 173, shop: false, bay: 4.4 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=khLK4U3DIb8gZySjaYu6Yw&heading=8&pitch=19
  348398797: { floors: 4, color: 0xdfd6c5, style: 'shutter', front: 173, shop: false, bay: 4.6 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=49etAtUnqWlMSwEKe4CB0A&heading=2&pitch=19
  348398793: { floors: 4, color: 0xd9cbb5, style: 'shutter', front: 173, shop: false, bay: 4.2, trim: 0xcaa48b },
  // White stone, grey recesses and glass balconies. Side view for height.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=4Hy8CHyaQVcpI0SoFrd60w&heading=331&pitch=38
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=49etAtUnqWlMSwEKe4CB0A&heading=55&pitch=19
  348398771: { floors: 6, color: 0xe4e2dc, style: 'glass', front: 173, shop: false, bay: 4.3, trim: 0x928d85 },

  // South side. Patterned brown bands under four rows of shutters.
  // The next two have six residential levels, one split by a grey stair
  // shaft, the other with paired enclosed porches above the palms.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=khLK4U3DIb8gZySjaYu6Yw&heading=172&pitch=19
  348398769: { floors: 5, color: 0xdacbb4, style: 'shutter', front: 353, shop: false, bay: 4.2, trim: 0x96734f },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=49etAtUnqWlMSwEKe4CB0A&heading=170&pitch=28
  348398788: { floors: 7, color: 0xcdb697, style: 'shutter', front: 353, shop: false, bay: 4.4, trim: 0xb4aa93 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=4Hy8CHyaQVcpI0SoFrd60w&heading=171&pitch=28
  348398804: { floors: 7, color: 0xc8ac8a, style: 'shutter', front: 353, shop: false, bay: 4.4 },

  // HaYarden, west side, December 2017. Three rows of shutters above
  // parking. The first footprint includes the shop at its northern end.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=wD9kOdYpEl2QNqxWwavmcQ&heading=290&pitch=19
  343063817: { floors: 4, color: 0xb9a48d, style: 'shutter', front: 93, shop: true, bay: 4.9 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=1hdHvVFyrS_lUy_r8kPfNA&heading=265&pitch=19
  343063793: { floors: 4, color: 0xc2ab90, style: 'shutter', front: 93, shop: false, bay: 4.3 },
  // Short projecting balconies beside a long enclosed wing, then darker
  // frames around white louvres over slender columns.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=BtDaL7zSGcom5vSMeowy8Q&heading=266&pitch=19
  343063780: { floors: 4, color: 0xd2bb9d, style: 'slab', front: 93, shop: false, bay: 4.4, trim: 0xe0d8c9 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=9TVWKz86TkmXiwWuZ_e2DQ&heading=269&pitch=19
  343063806: { floors: 4, color: 0xc5b39e, style: 'shutter', front: 93, shop: false, bay: 4.4, trim: 0x938577 },
  // Long pale galleries, followed by darker bands and a shorter end
  // block with glazed bays at the Tel Hai crossing.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=F85x9AcW48artnn9nvkQNA&heading=261&pitch=19
  343063803: { floors: 4, color: 0xd9c6aa, style: 'shutter', front: 93, shop: false, bay: 4.7 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=rzKPfA62jOs_3HLzNJw0xg&heading=277&pitch=19
  343063795: { floors: 4, color: 0xc6b39b, style: 'shutter', front: 93, shop: false, bay: 4.1, trim: 0x9f8a75 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=_HzVQBWQDPBI65-Qg3TmpA&heading=272&pitch=19
  343063782: { floors: 4, color: 0xc3ac92, style: 'shutter', front: 93, shop: false, bay: 4.2 },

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

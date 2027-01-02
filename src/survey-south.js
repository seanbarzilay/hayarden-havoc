// Google Street View, August 2022 unless noted. Colours, bay widths and
// obscured floors are estimates. Some outlines group adjoining homes.
// Link headings look towards the building. Front bearings face the street.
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

  // Tabenkin west. Three tiers of shutters above columns, peach end wall.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=3XcxDJjGJ8aCaiU2eYrhGQ&heading=0&pitch=25
  292683582: { floors:4, color:0xd8bda6, style:"shutter", front:166, shop:false, bay:3.6, trim:0xe3e3df },
  // Next door, a fourth tier and a narrower central stack of enclosed balconies.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=7_VdlmJOrGuMAWz94spTlg&heading=341&pitch=25
  292683595: { floors:5, color:0xe1d9c6, style:"shutter", front:166, shop:false, bay:3.2, trim:0xb4aa99 },
  // Across the street, long glazed balconies flank a tall open recess.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=3XcxDJjGJ8aCaiU2eYrhGQ&heading=197&pitch=25
  292683579: { floors:7, color:0xe4e3df, style:"glass", front:343, shop:false, bay:4.3, trim:0x76787a },

  // Tabenkin 25 and 23. Matching white towers with paired balcony stacks,
  // a narrow central spine and cream surrounds to the outer windows.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=nyBC5DGpRov2eXtGwpz9-w&heading=157&pitch=45
  538214967: { floors:10, color:0xe5e3df, style:"tower", front:345, shop:false, bay:3.9, trim:0xd8cbb6 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=d99DQebosxscJOVbflZw3Q&heading=177&pitch=45
  538214968: { floors:10, color:0xe9e7e1, style:"tower", front:345, shop:false, bay:4, trim:0xddd1be },

  // East of Shtaitser Garden on Yavne'eli. Red tile hips behind a timber screen,
  // then a wider roof with two dormers opposite the Keren HaYesod junction.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=1SPQ01Ird82P0ubDoJUsIQ&heading=349&pitch=18
  329751300: { floors:2, color:0xdacbb6, style:"house", front:185, shop:false, bay:3.7, trim:0x84634d },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=b2Mu2xrI1R5dCqTqxT6Fyg&heading=340&pitch=18
  329751313: { floors:2, color:0xe3d3bc, style:"house", front:178, shop:false, bay:4.4, trim:0x946c53 },
  // Community centre opposite. Broad upstairs windows between blue-grey bands.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=1SPQ01Ird82P0ubDoJUsIQ&heading=175&pitch=18
  322957625: { floors:2, color:0xd8cfbf, style:"plain", front:6, shop:false, bay:4.8, trim:0x607382 },
  // Low bungalow on the far corner with a shallow brown tile roof.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=4l7I6u6QqnDjVNjZeV74mQ&heading=158&pitch=18
  329751377: { floors:1, color:0xe1d0b8, style:"house", front:346, shop:false, bay:3.3, trim:0x92775d },
  // Keren HaYesod. Shuttered galleries over open parking on the east,
  // small barred windows and a deep sand-coloured canopy on the west.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=IQJI0kv-18D_3KJXKDNwDw&heading=95&pitch=18
  322957636: { floors:5, color:0xe4dfcf, style:"shutter", front:263, shop:false, bay:3.3, trim:0xc0beb2 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=l8BjgFTDaBC113d2-yE-VQ&heading=270&pitch=30
  322957641: { floors:5, color:0xece8dd, style:"plain", front:87, shop:false, bay:3.9, trim:0xb19b81 },

  // HaMea veEkhad, January 2018. White box with a high ribbon of windows,
  // then a grey pair with offset eaves and an open balcony at one end.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=CnsVkAo7EH7SITlVF4tpIQ&heading=220&pitch=8
  349684697: { floors:2, color:0xe4e4de, style:"plain", front:14, shop:false, bay:3.3 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=h-6PTWE4n7ZIbo0xcjFUZg&heading=180&pitch=8
  349684658: { floors:2, color:0xc5bfb4, style:"slab", front:14, shop:false, bay:3.9, trim:0xb7afa2 },

  // HaMea veEkhad, August 2022. Charcoal vertical screen beside white stucco.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=uPfe2B2OE6ofUeGzWZ1LaA&heading=185&pitch=8
  349684573: { floors:2, color:0xd6d5d1, style:"plain", front:14, shop:false, bay:3, trim:0x38393e },
  // North side towards Alexandroni. Grey shutters and a recessed balcony,
  // then a white overhanging roof and a tan house with a dark strip window.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=6IcthF0IhmlWz9izjuDiTw&heading=345&pitch=8
  542561808: { floors:2, color:0xd9d8d3, style:"plain", front:194, shop:false, bay:2.7, trim:0x676768 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=pI31NOjUz59sg6iHY48A3w&heading=343&pitch=8
  542561814: { floors:2, color:0xeae6d9, style:"plain", front:194, shop:false, bay:3.2, trim:0xc6c1ae },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=_4zA-5mxVKlS8nLdq7r19w&heading=355&pitch=8
  542561813: { floors:2, color:0xc9ad8d, style:"plain", front:194, shop:false, bay:3.3, trim:0x715342 },

  // Ramat Hen along Edis Grove, south to north. Pale gable behind the tree,
  // a mint balcony with a light railing, then a recessed third floor over
  // a row of narrow windows and a dark entrance canopy.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=kmWMRGJu4-6MeCCpLlsxBw&heading=300&pitch=8
  349690181: { floors:2, color:0xe7decf, style:"house", front:110, shop:false, bay:3.6, trim:0x98735b },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=ubkuMDZZlKi03SVItbh3HQ&heading=311&pitch=8
  349690190: { floors:2, color:0xcfdac7, style:"slab", front:108, shop:false, bay:3.5, trim:0xdfe2d7 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=vc8oRGBqWXqug3zWDLzb9g&heading=278&pitch=8
  349690110: { floors:3, color:0xe8d9bf, style:"plain", front:108, shop:false, bay:2.9, trim:0x725742 },

  // Givati by Masada. Tan and white gables with rust-coloured eaves.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=mGX__3ZPV_IoeefKnrO41w&heading=270&pitch=8
  349690059: { floors:2, color:0xd4bc9e, style:"house", front:110, shop:false, bay:3.9, trim:0x925b44 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=C4fZVuaEAaxhKog5AfeIXg&heading=284&pitch=8
  349690143: { floors:2, color:0xf2efe9, style:"house", front:110, shop:false, bay:3.3, trim:0x9a6045 },
  // Long white upper gallery with wide silver shutters above the garage.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=2Tbvujg8PD6OfyEI48J9NA&heading=275&pitch=8
  349690154: { floors:2, color:0xecece7, style:"shutter", front:112, shop:false, bay:4.6, trim:0xc4c6c6 },
  // Opposite the grove, ochre gable over a shaded porch behind a stone wall.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xsatDmu1nJOMhaBhOWbsIw&heading=122&pitch=8
  349690901: { floors:2, color:0xc7ab89, style:"house", front:293, shop:false, bay:4.1, trim:0x725742 },

  // Givati south of HaMea veEkhad. Flat white parapet above a blue fence
  // opposite three levels with a continuous band of pale stone.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=ayvj9yXiNW7eojvYwjqR1A&heading=310&pitch=8
  349690122: { floors:2, color:0xeceae3, style:"plain", front:118, shop:false, bay:3.9 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=ayvj9yXiNW7eojvYwjqR1A&heading=103&pitch=8
  349690835: { floors:3, color:0xcbbba4, style:"plain", front:298, shop:false, bay:3.1, trim:0xe0d7ca },
  // Single-storey cream frontage opposite a pair of deep concrete frames
  // with white screens and glass railings.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=tIHhlC_OpbJ6ispxJuMlVA&heading=287&pitch=8
  349690038: { floors:1, color:0xe5d9c7, style:"plain", front:118, shop:false, bay:3.5 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=tIHhlC_OpbJ6ispxJuMlVA&heading=118&pitch=8
  349690890: { floors:2, color:0xe5e4df, style:"frame", front:298, shop:false, bay:2.9, trim:0x91897d },
  // Pale stone with square shutters, followed by an upper floor spanning
  // the carport. The small terrace shelter is excluded from the floor count.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=3EljWUtdR1ZM1xn2eAJkIg&heading=290&pitch=8
  349690124: { floors:2, color:0xd9cbb4, style:"plain", front:118, shop:false, bay:3.4 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=ZaPtYoB7gkNjjN5WqnphuQ&heading=292&pitch=8
  349690061: { floors:2, color:0xece1cc, style:"plain", front:118, shop:false, bay:3.5, trim:0xd3c4ab },
  // Across from the carport, a brown projecting roof over a strip of shutters.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=ZaPtYoB7gkNjjN5WqnphuQ&heading=126&pitch=8
  349690861: { floors:2, color:0xc6aa88, style:"plain", front:298, shop:false, bay:4.1, trim:0x795b47 },
  // White frame around an open roof terrace opposite a sand-coloured block
  // with a stone corner strip and a projecting cap.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=tDMLJuiDnoPbmdRwZ-jBXQ&heading=288&pitch=8
  349690166: { floors:3, color:0xeaeae6, style:"frame", front:118, shop:false, bay:3.1, trim:0xf4f2eb },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=tDMLJuiDnoPbmdRwZ-jBXQ&heading=120&pitch=30
  349690814: { floors:3, color:0xdccab5, style:"plain", front:298, shop:false, bay:3.8, trim:0xe8dccb },

  // HaHavatselet, south side. Enclosed upper gallery over a recessed porch,
  // then a white pair under red tiles and a sand-coloured recessed stairwell.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=MaMIwaamkMQCwHpfwfCjOw&heading=201&pitch=18
  266079542: { floors:2, color:0xd6c5ab, style:"shutter", front:20, shop:false, bay:4.2, trim:0xe2ded6 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=B4DDXQGyHCaEOVwV_Jnq-A&heading=198&pitch=18
  266079663: { floors:2, color:0xe4e0d6, style:"house", front:20, shop:false, bay:3.5, trim:0xa27860 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=7tqq9A3UruopgMHC4Enb3g&heading=192&pitch=18
  266079613: { floors:2, color:0xd2c0aa, style:"plain", front:19, shop:false, bay:3.3, trim:0xf1e9db },
  // Across the road, a long ochre block with horizontal bands of shutters.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=wrQH1nmxPkUba88JixKquQ&heading=6&pitch=18
  266079568: { floors:3, color:0xcfba9e, style:"shutter", front:199, shop:false, bay:3.8, trim:0xe1dbcc },

  // Harel, west side from Aluf David. Dark blinds and raw concrete set into
  // white walls, then a cream upper storey cantilevered over a garden.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=HytSpgUnl0MWn65NimrzKg&heading=279&pitch=11
  349684774: { floors:2, color:0xf2f0e9, style:"plain", front:104, shop:false, bay:3.7, trim:0x373835 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=2fFpvqUV7T57kVNCAooMAw&heading=282&pitch=11
  349684587: { floors:2, color:0xeee6d5, style:"plain", front:104, shop:false, bay:3.5, trim:0xbcb7ac },
  // Paired projecting window guards under tiled eaves. The next house has
  // a narrow red fascia and small white shutters above a high hedge.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=6Cby9K-V8t90GyhiQnp68A&heading=276&pitch=11
  349684625: { floors:2, color:0xddd6c7, style:"house", front:104, shop:false, bay:3.1, trim:0xa48169 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=KxxjiOPHMaEEusbGahOXag&heading=286&pitch=11
  349684667: { floors:2, color:0xe7e1d6, style:"plain", front:104, shop:false, bay:3.6, trim:0x985940 },
  // Flat parapet with deep-set square openings above the entrance steps.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=qzJH2yiNyATcoN-9lulv5g&heading=290&pitch=11
  349684776: { floors:2, color:0xece5d9, style:"plain", front:104, shop:false, bay:3.3, trim:0xd9c9b4 },
  // Low blue-grey house with a projecting flat roof behind a slatted fence.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=vjmm91LpNjCMngPvpQSfVg&heading=292&pitch=11
  349684559: { floors:1, color:0xa3acb3, style:"plain", front:104, shop:false, bay:3.9, trim:0x77838b },

  // Harel, east side. The corner site was under construction.
  // Model the tiled wing and count the taller rear section as a second level.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=HytSpgUnl0MWn65NimrzKg&heading=91&pitch=11
  349684582: { floors:2, color:0xb9afa0, style:"house", front:284, shop:false, bay:3.2, trim:0x985f4e },
  // White pair with slit windows and striped awning, low hipped roof behind
  // a picket fence, then a projecting grey surround framing a strip of blinds.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=GasIxqWtRsfiPG25QY90mA&heading=112&pitch=11
  349684728: { floors:2, color:0xe1dfd7, style:"plain", front:284, shop:false, bay:3.8, trim:0x998e7d },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=jb6hPAPPJvyeT6sATDwHTQ&heading=104&pitch=11
  349684686: { floors:1, color:0xe3dfd8, style:"house", front:284, shop:false, bay:3.6, trim:0x967358 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=qzJH2yiNyATcoN-9lulv5g&heading=92&pitch=11
  349684647: { floors:2, color:0xdedacf, style:"plain", front:284, shop:false, bay:4.6, trim:0x989896 },
  // Broad blinds behind a dark rail, a hipped roof with a skylight, and
  // a shallow iron balcony between narrow black window frames.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=sJmHGQ8YJXfvSAfpDhZEAA&heading=114&pitch=11
  349684807: { floors:2, color:0xcbb89e, style:"shutter", front:284, shop:false, bay:4.4, trim:0x594f47 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=0KR0DahWBBm8oe5GOyMhig&heading=106&pitch=11
  349684749: { floors:2, color:0xd9d1c6, style:"house", front:284, shop:false, bay:3.8, trim:0x8d6952 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=A1XYFcN-DDeY05N5aP6pqQ&heading=86&pitch=11
  349684712: { floors:2, color:0xe3dfcf, style:"slab", front:284, shop:false, bay:3.1, trim:0x494642 },
  // Pale masonry with white window guards. At the bend a stepped roofline
  // and two small high windows suggest a partial third floor.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=SQOHBGoJZtLVzyYprpAzaA&heading=93&pitch=11
  349684549: { floors:2, color:0xd5c4a9, style:"house", front:293, shop:false, bay:4.2, trim:0xf0e8db },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xn42mXmEQ0iiUCBr03Aptw&heading=102&pitch=11
  349684764: { floors:3, color:0xddd2bd, style:"plain", front:305, shop:false, bay:3.6, trim:0x968f80 },

  // Harel, opposite side towards HaSeren Dov. Grey brick between white
  // returns, terracotta walls with a deep overhang and rough white stone
  // under a flat parapet. Height behind the terracotta wall is estimated.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=5WQt1o_mxLgA_KgqcBfIHw&heading=307&pitch=11
  349684603: { floors:2, color:0x9e9c9a, style:"plain", front:104, shop:false, bay:3.2, trim:0xe9e8e2 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=0KR0DahWBBm8oe5GOyMhig&heading=264&pitch=11
  349684646: { floors:1, color:0xc58767, style:"plain", front:104, shop:false, bay:3.8, trim:0x734a37 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=A1XYFcN-DDeY05N5aP6pqQ&heading=251&pitch=11
  349684564: { floors:2, color:0xe2dacb, style:"plain", front:104, shop:false, bay:4.4, trim:0x9e674d },
  // Dark-framed grid in a weathered ochre facade, then full-height glazing
  // behind a cream boundary wall.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xhlR2LUhuTQdl7gPXTgQ3Q&heading=311&pitch=11
  349684605: { floors:2, color:0xd6bf9e, style:"plain", front:104, shop:false, bay:3.9, trim:0x726558 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=xn42mXmEQ0iiUCBr03Aptw&heading=323&pitch=11
  349684700: { floors:2, color:0xd8cfc0, style:"plain", front:128, shop:false, bay:4.3, trim:0x444340 },

  // Kiryati, east side from Aluf David. Offset eaves with high ventilation
  // slots, a broad silver blind beside a tiled wing and a square white
  // projection with a vertical strip of stone.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=fYUzjicwXZbdc2kfrR09mg&heading=97&pitch=11
  349684637: { floors:2, color:0xd7d2c4, style:"plain", front:284, shop:false, bay:3.8, trim:0x756156 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=O40EpyJiS3rhpT2leNtFLQ&heading=116&pitch=11
  349684596: { floors:2, color:0xd3ccba, style:"plain", front:284, shop:false, bay:4.5, trim:0xb6b6b2 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=lQNpBxBcgSSB9r4JK3XFcw&heading=102&pitch=11
  349684552: { floors:2, color:0xe8e5db, style:"plain", front:284, shop:false, bay:3.1, trim:0xcbbba4 },
  // A red tiled canopy under the balcony, followed by a deeper balcony
  // under exposed rafters with a small set-back upper room.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=qLg4mEICd5jHKXy5xgA-hA&heading=112&pitch=11
  349684702: { floors:2, color:0xece8de, style:"slab", front:284, shop:false, bay:3.9, trim:0x946447 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=JsyojhFTQ1qNAhBCpaMNMA&heading=96&pitch=11
  349684661: { floors:3, color:0xd9d7cd, style:"slab", front:284, shop:false, bay:3.3, trim:0x74695c },
  // Small projecting balcony above a wide brown garage door, followed by
  // a slate-grey upper box over parking with a pair of pale shutters.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=mDKlpsT2gbeMZuwYfxpTFg&heading=102&pitch=11
  349684577: { floors:2, color:0xd9ccbb, style:"slab", front:284, shop:false, bay:4.2, trim:0x675348 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=WfRXUuPB3fKZxZ4aW3ZfWg&heading=114&pitch=11
  349684799: { floors:2, color:0xa3a6a7, style:"plain", front:284, shop:false, bay:3.8, trim:0xeae4d9 },
  // A low brown parapet above a shaded grille. Further down, a long flat
  // cap over white shutters and a stepped buff facade above the hedge.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=nydmUcqvn12jj7mpPM-V1Q&heading=113&pitch=11
  349684562: { floors:1, color:0xab9480, style:"plain", front:284, shop:false, bay:3.4, trim:0x635143 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=iCFPdzhjZoY4B_90paGu8Q&heading=122&pitch=11
  349684790: { floors:2, color:0xddd3c6, style:"slab", front:287, shop:false, bay:3.7, trim:0xa9887e },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=AJRk44nUNhSVQ9Y8ptv6gw&heading=106&pitch=11
  349684745: { floors:2, color:0xd5c2aa, style:"plain", front:291, shop:false, bay:3.2, trim:0x736e65 },
  // One mapped outline spans a low tiled wing and a scaffolded extension.
  // Use the height of the extension and the roof of the older wing.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=7HD4mRlUgyyclm4fxQgL6Q&heading=116&pitch=11
  349684677: { floors:2, color:0xccc2b1, style:"house", front:295, shop:false, bay:4.1, trim:0x9b6c52 },
  // A pale gable and paired white shutters above a tall hedge.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=idveGla44b1OpkpB9AtsQA&heading=128&pitch=11
  349684639: { floors:2, color:0xe2dfce, style:"house", front:304, shop:false, bay:3.6, trim:0xeae9e4 },

  // Kiryati, west side. A long low red roof, then two slender vertical
  // windows in a raised white section. The next outline includes a taller
  // stone-faced half with two small metal window rails on the top floor.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=fYUzjicwXZbdc2kfrR09mg&heading=282&pitch=11
  349684623: { floors:1, color:0xe9deca, style:"house", front:104, shop:false, bay:4.1, trim:0xa26a4c },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=O40EpyJiS3rhpT2leNtFLQ&heading=270&pitch=11
  349684665: { floors:3, color:0xeeece6, style:"plain", front:104, shop:false, bay:3.1, trim:0xc7c2b9 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=lQNpBxBcgSSB9r4JK3XFcw&heading=279&pitch=11
  349684707: { floors:3, color:0xe4d9c6, style:"plain", front:104, shop:false, bay:3.4, trim:0xc4aa89 },
  // Dark overhanging eaves over narrow bars, a projecting cream box with
  // square shutters and a broad gable over horizontal louvres.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=tawR_YJCwm8g6X6XeTpbQQ&heading=301&pitch=11
  349684601: { floors:2, color:0xd7d0bf, style:"house", front:104, shop:false, bay:3.4, trim:0x765e4c },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=KkrFX9JNQ83TXdxJSxzjWw&heading=311&pitch=11
  349684642: { floors:2, color:0xe5d7c3, style:"plain", front:104, shop:false, bay:3.2, trim:0x9f9487 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=WfRXUuPB3fKZxZ4aW3ZfWg&heading=285&pitch=11
  349684708: { floors:2, color:0xebdabc, style:"house", front:104, shop:false, bay:4.2, trim:0x9a674b },
  // Small high windows above the palms, then a gridded corner enclosure
  // with three slots in the parapet by the junction.
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=_2ewBnbqNz1yzpNZoungRw&heading=298&pitch=11
  349684615: { floors:2, color:0xe2caac, style:"plain", front:110, shop:false, bay:3.8, trim:0xe8e1d4 },
  // https://www.google.com/maps/@?api=1&map_action=pano&pano=idveGla44b1OpkpB9AtsQA&heading=294&pitch=11
  349684722: { floors:2, color:0xd4c6b5, style:"shutter", front:128, shop:false, bay:4.6, trim:0x594f47 },
};

# HaYarden Havoc

A 3D browser game set around the real storefronts at #94 HaYarden Street in Ramat Gan. Play as a tan dog with folded ears, white paws and a curled tail. Leap onto car roofs, scatter produce and start chain reactions in traffic.

Play it at [seanbarzilay.github.io/hayarden-havoc](https://seanbarzilay.github.io/hayarden-havoc/) in a browser with WebGL 2. It is a static site with no third-party requests.

To run it locally, serve this folder and open the address it prints. Opening `index.html` directly from disk no longer works, because browsers block workers and downloads on `file://` pages.

```sh
npx http-server .
```

| Key | Action |
| --- | --- |
| WASD or arrow keys | Move |
| Shift | Sprint |
| Space | Bark and dash |
| F or left click | Attack with your weapon or bite a prop or vehicle |
| X or right click | Dodge in Free roam. Move to pick a direction or stand still to hop back. |
| H | Eat a healing biscuit |
| B | Challenge the nearby boss |
| I | Open stats and weapons |
| M or tap the minimap | Pause and open the street map |
| J | Jump on land or paddle harder in the lake |
| V | Switch between the normal and low chase cameras |
| G | Throw the tennis ball in Free roam |
| C | Open photo mode |
| Q or tap the objective tracker | Open Objectives |
| Esc | Pause or resume |
| P or E | Pet the dog |
| R | Retry on the results screen, restart a timed mode or start Classic from ordinary Free roam |

Touch controls are available on mobile. If a call interrupts the audio, return to the game and tap a control to resume sound. Use Mute and Reduce motion to adjust the experience.

**Bite** works at close range. Face a flower bucket outside #94 and press **F**. A bite breaks one prop, even a stand that usually takes two hits, and adds 40 points times the combo. Watch the gold strip on the Bite button for its 0.64-second cooldown. You can still bark and dash while it refills. Nearby pedestrians recoil, shield their heads or run. A startled shopper can drop a bag or drink. Witnesses react after a short delay.

**Jump** toward a car from about two metres away. Press **J** while moving forward, then release forward as you approach the landing. Walk along the hood and roof, jump again or walk off the edge. You can also land on empty benches, picnic tables, bins, crates, café chairs and tables. Break the prop underneath you and you’ll drop to the ground.

**Car damage** works on parked cars and cars in traffic. Ram, bark, bite or land on a car three times. Watch for dented panels, cracked windows, a broken light and steam. Traffic slows with each hit and stops when totaled. A stopped car can back up its lane. Buses, scooters and bicycles can also break. Riders dismount and wrecks clear from the road. Starting a new game repairs the damage.

**Scenery damage** lasts until you start a new game, even when you jump between neighborhoods. Bite a hedge to clear a gap, bark to knock down nearby signs or use a heavy weapon to bring down a building. Trees usually take two ordinary hits and buildings take five. Destroying a bench removes its landing surface. Roads, walkable decks, water, arena boundaries and mission markers remain in place.

**Street displays** of parcels, drums and barriers break apart on a sprint, bite or bark wave. Each display counts once toward the combo and Street Rush timer. Try the parcel stacks near the shops at #94.

## Objectives

Choose **Objectives** on the title screen to open the mission board in Free roam. During play, press **Q**, tap the tracker or open **Menu → Objectives**. Starting a mission from a timed round ends the round. Selecting another destination, a new mission or a time trial ends the current mission.

Each 60-second **Classic** round has three goals drawn from fifteen rotating sets. Complete them in any order for 250 points each, plus 500 more for all three. The tracker shows the next unfinished goal. Open the board to check all three. The set changes each round and the final score includes the bonus.

For **Street Rush**, choose **Menu → Play → Street Rush**. Start with 25 seconds and earn 5 seconds for every three props you wreck. A chain reaction can earn several bonuses. **Play again** restarts the same mode. Classic and Street Rush have separate high scores.

Free roam has **220 replayable missions across 38 activities**. The five Street fair activities appear first. Each has eight challenges. Choose an activity or search across the neighborhood by name, activity or place. Star a mission to add it to **Favorites**. Use **Recent** for the last eight distinct missions you started. **Unfinished** shows what’s left. Use the page arrows to browse eight results at a time. **Surprise me** favors unfinished missions and respects your search and list filters.

Choose any mission to go straight to its start. Follow the mint arrow and minimap line. The line gives the direction to the next target, so you may need to go around buildings. Open the board to retry or end a mission. Your time stops while the menu, photo mode or street map is open. After finishing, **Next up** suggests another unfinished mission in the same activity when possible. In the Cup or Daily tab it prioritizes that challenge set. During precision games, **Space** or **Bark** acts in place so you can keep your aim.

| Category | What to do |
| --- | --- |
| Rescue | Find Milo, Luna or Coco and lead the puppy to the waving owner. If the arrow points back at the puppy, slow down and let it catch up. |
| Scent | Follow paw prints to each ring. Stay in the ring for a moment to sniff out clues, then dig up a rubber duck, a cup or a picnic basket. |
| Agility | Tackle 20 stations across three courses. Run through hoops, weave between cones and jump at the striped approach to a low bar. If you miss, jump again on the gold oval. |
| Courier | Stop inside a ring to pick up flowers, pastries or oranges. Wait at each delivery ring for the handoff. Earn a 100-point tip by avoiding wrecks and car alarms while carrying the load. |
| Discs | Run into the marked circle before the disc arrives. Wait there to catch it, or jump at the catch for 50 bonus points. Missed throws repeat. |
| Herding | Round up two, three or five ducks. Follow the loose ducks toward the mint pen. Bark close by for a burst of speed. |
| Cleanup | Use **Bite** near a bottle or newspaper to carry it. Run to the orange bin for bottles or the blue bin for paper. Each delivery is worth 50 points. Bite collects litter during these missions. |
| Splash | Wait for the mint light to cross a sprinkler gate. After a splash, return to the gold ring to try that gate again. |
| Memory | Watch numbered toys light up. Repeat the pattern by visiting each toy in order. A mistake replays the remaining pattern. Stand still for a hint. |
| Bowling | Bark beside the ball to send it down the dotted line. During bowling, barking keeps the dog at the line. Move sideways to aim and bowl again until all pins are down. Each pin earns 25 points. |
| Sneak | Tap forward to creep past sleeping cats. Stop on red and pause in each checkpoint ring. If you get caught, return to the blue ring. |
| Rivals | Race Pip the corgi for balls and bones. Reach the toy first for 100 points. If Pip wins, grab the replacement for 50 and continue. |
| Mini golf | Bark when the dotted line turns mint. The dog stays at the tee. Take on a bank shot, windmill and ramp. Misses return to the tee with aim assistance. |
| Birds | Approach a flock and bark when the ring turns mint. Each flock earns 75 points. |
| Garden | Pause by the blue tap to fill your pail. Take water to each flower bed. Avoid barking with a full pail for a 50-point bonus per bed. |
| Jump rope | Stand in the ring and press J or tap Jump on the mint cue. Misses repeat and you keep each successful skip. |
| Shuffle | Watch which cup hides the golden bone. Follow the swaps, then walk to your pick. Wait for a numbered hint if you lose track. Free-roam biscuits and the football stay hidden while the cups are out. |
| Hockey | Stay near the puck. Bark on mint to beat the keeper. In Pro, hit the gold corner as it swaps sides. |
| Balloons | Follow the gold ring. Jump when it turns mint to pop the balloon. In the last four courses, lead the drifting balloons. |
| Fire drill | Bark inside the mint ring to spray the practice flames. Pro rigs have two sides. Switch rings and spray again within 5 seconds for a bonus. |
| Treasure | Pause in each gold ring to read the pirate map or collect a jeweled key. Stay on the red X until the chest opens. |
| Butterflies | Tap forward near each butterfly and stop in the gold ring. A gentle approach blooms extra flowers for 50 points. Startled one? Stay still until it lands. |
| Hoops | Bark beside the basketball when the dotted arc turns mint. Sink two free throws, or three on pro courts. Misses widen the timing window. |
| Scooter chase | Follow the checkered scooter. Run into each dropped flag for 50 points, or 100 while the mint ring lasts. The rider waits for you. |
| Pop up | Follow the arrow to the toy. Bark inside the mint ring before the gold timer runs out. Miss twice and the next toy waits for you. |
| Duck parade | Walk up to each duckling in any order. Lead the whole line into Mother Duck’s mint ring and watch them gather around her. |
| Skate slalom | Steer your board between the cones over each mint stripe. Ease off for tight turns. Miss a gate? Roll back through it from either side. |
| Volley | Run to the gold ring and stay until the beach ball arrives. Your dog bumps it back automatically for 75 points. Missed serves repeat with extra time. |
| Star walks | Walk through the gold rings in order. Stay near the dots for 25 extra points per line. Revisit lit stars to close loops. |
| Bakery | Walk into mint rings to collect ingredients, then return to the striped cart. A + means any order. Follow the arrows in sequence on later tickets. |
| Sweeper | Stand in the gold ring. Press J or tap Jump when it turns mint and says JUMP. Follow the ring when it moves. Missed sweeps repeat. |
| Trick show | Follow the judge in the ring. Release controls to stay. For Air Bark, jump and bark before landing. Quick tricks earn 25 extra points. |
| Lifeguard | Bark beside the life ring when the dotted arc turns mint. Reel in the toy seals. Missed throws widen the timing window. |
| Detective | Match the lost item by color and shape. Pause in its ring to inspect it, then return to Lost & Found. Wait for a hint or solve it unaided for 50 extra points. |
| Toy train | Stand on the gold switch until the signal turns mint. Beat the train to the stop for 50 extra points. The carriage waits if you’re late. |
| Kites | Run through the gold wind rings in order. Reach one with at least 50% lift for 25 extra points. A low kite takes off again in the next ring. |
| Pinball | Bark to launch. Bark again when the paddles turn mint for 50 points, or wait for gold for 100. Fill the lights above the table. A missed ball comes back with your score intact. |
| Extras | Jump, bark and pet in order in **Trick routine**. Fetch two balls in a row in **Double fetch**. Score a football goal in **Top corner**. In **Park walk**, go from the plaza to the promenade, playground and pavilion on foot. |

**Objectives → Cup** offers four seasons with 44 chapters of five missions. Pick any trophy to start. Earlier clears count automatically.

- **Original** covers the first 60 missions. Win five chapters for Cup champion, eight for Festival champion and all twelve for Top dog.
- **Festival** introduces the fifteen new activities. Each set of three chapters takes you through a sports circuit, a neighborhood outing and a performance challenge.
- **Pro** brings the same activities back with tougher courses, timing and combinations. Clear 180 different missions for HaYarden legend.
- **Fair** adds eight chapters, each with one challenge from every Street fair activity. Clear all 220 missions for Grand marshal.

**Objectives → Relays** starts a three-stage run. Each leg starts automatically after a short break. The clock counts play time only. Each stage counts toward your normal mission records, Cup and daily goals. Use **Q → Restart relay** to start over. Leaving a relay keeps completed mission records. Your relay record updates only when you finish all three stages.

| Relay | Stages | Gold | Paw prints |
| --- | --- | --- | --- |
| Park dash | Trick routine → Easy catches → First hurdles | 30 s | Mint |
| Helping paws | Find Milo → Bottle patrol → Flowers for a fare | 47 s | Coral |
| Water games | Cool crossing → First strike → Duck patrol | 27 s | Sky |
| Sharp senses | Toy parade → Catnap picnic → Match day | 65 s | Lilac |
| Victory lap | Toy cup → Tenpin finale → Garden gauntlet | 44 s | Sun |
| Club day | First putt → First skip → Peekaboo | 38 s | Pearl |
| Morning patrol | Picnic patrol → Daisy patch → Bank shot | 54 s | Lime |
| Street masters | Four cup final → Ramp finale → Skip sprint | 59 s | Rose |
| Shootaround | First faceoff → First swish → Beach ball debut | 32 s | Ice |
| Little wonders | Ribbon run → Monarch morning → Playground peeps | 41 s | Peach |
| Street wheels | First delivery → First carve → Boulevard dash | 45 s | Indigo |
| Show dogs | Pond pals → Backspin → Leap and freeze | 39 s | Cherry |
| Treasure island | Jade lagoon → Cassiopeia → Lemon loaf | 46 s | Lagoon |
| Fire and flight | Pro twin jets → Drifting stars → Violet loop | 66 s | Ember |
| Big leagues | Double switchback → Pro bank final → Long range pro | 44 s | Orchid |
| Closing night | Halftime rush → Double spin final → Best in show | 88 s | Jade |
| Day at the fair | Seal school → First departure → First flip | 39 s | Apricot |
| Wind patrol | Lemon twist → The missing cap → Harbor drill | 48 s | Aqua |
| Last train | Skipping stations → Orchard breeze → Double trouble | 55 s | Violet |
| Fair champions | Case of the final whistle → Pro coast guard → Jackpot run | 79 s | Ruby |

Meet the target for gold. Finishing within 150% of the target earns at least silver. Every other finish earns bronze. Tap the tracker at the finish to see your splits and equip the trail. You can switch trails or turn them off under **Gear**. Reduce motion hides all trails.

**Objectives → Relays → Build a relay or enter a code** lets you choose three missions, randomize a lineup or use your first three favorites. A shorter favorites list repeats. Enter **57-41-53** to try Peekaboo, First putt and First skip. For a new challenge, try **061-103-180** for First faceoff, West wing and Best in show. Codes use three digits per stage when any mission number exceeds 99. Older codes still work. Give the code to a friend to play the same lineup offline. Scores stay local and randomized challenges can vary on each run.

Custom relays keep a best total and stage times for each code. Replays show how each stage compares with the previous best run. The builder lists your last five completed codes. Custom stages count toward mission progress. Paw prints and medals come from the twenty preset relays.

**Objectives → Daily** offers three missions each day. Complete all three before local midnight to build a streak. Earlier best times stay intact. You can earn daily credit by replaying a mission without beating your record. Skipping a day breaks the streak.

**Objectives → Gear** lets you change outfits. The Picnic Bandana, River Scout, Midnight Cape and Sunburst Crown unlock at 1, 4, 8 and 12 different missions. Finish 16 for Honeybee, 20 for Bay Patrol and 25 for Peacock Parade. Orbit Ranger unlocks at 30, Dino Plush at 35 and Monarch at 40. Complete 45 for Sky Ace, 50 for Strawberry, 55 for Reef Shark and 60 for Royal Dragon. Every ten new completions from 70 through 180 unlock another outfit. Choose **Original** to remove the outfit. Replays can improve your best time. Mission records, equipment choice and the round rotation are stored locally when browser storage is available. Unfinished missions reset on reload.

| Missions | Outfits in unlock order |
| --- | --- |
| 70, 80, 90, 100 | Sunset Regatta, Crab Cakes, Bubble Sub, Pearl Palace |
| 110, 120, 130, 140 | Bengal Cub, Tree Frog, Tropical Toucan, King Cobra |
| 150, 160, 170, 180 | Saturn Express, Moon Mage, Aurora Stag, Supernova Seraph |
| 190, 200, 210, 220 | Little Engineer, Surf Rescue, Sherlock Bones, Kite Festival |

## Menu and activities

Press **Esc** or tap **Menu** during play. Choose **Golden hour** for long shadows or **Moonlight** for a night walk. Turn the active setting off to return to daylight. **Rain** adds overcast skies, falling drops, puddles and rain sounds. Passing vehicles leave tracks and throw up spray. Barks echo off nearby buildings. Listen for changes in the dog’s paw sounds as he moves from pavement to park grass and the lake boardwalk. Rain works at any time of day. In clear weather, shafts of light show through gaps between trees and buildings. Windows along the skyline light up at night. **Dog companion** brings a smaller tricolor dog who follows you on land and reacts when you bark. **Badges** tracks 145 challenges and your landmark count. Pick a collar color in **Play**. Three are available immediately, four unlock as you earn badges, and defeating Mother Goose unlocks Lake Gold. The game saves badges, visits, preferences and records locally when the browser allows storage.

**Photo mode** freezes the action. Drag or use the arrow keys to orbit, zoom with the slider or wheel and use **Turn around** for the opposite view. Toggle **Look here** to have him turn toward the camera with a slight head tilt. Toggle it again to restore his original pose. Zoom all the way in for a portrait. **Save PNG** captures the street and dog with attribution. The grid and controls stay out of the photo. Pedestrians standing between the lens and the dog are hidden for that shot.

### Fetch

In **Free roam**, face an open stretch of pavement and press **G** or tap **Fetch** to throw a tennis ball. Follow the yellow-green ring and run over the ball before the countdown ends. Press **G** again while the ball is out for a direction hint. Each successful retrieval builds your streak. Throws get longer and the timer drops from 13 to 8 seconds. A timeout or moving more than 50 m away returns the ball and clears the streak. Fetch is separate from timed-round scoring.

### Time trials

Select **Menu → Time trials** and choose a course. Starting a trial leaves the timed round and takes you to Free roam. The clock starts when you move. Follow the mint gates in order and cross the gold checkered finish. The map points to the next gate. Each course saves your best time in this browser when local storage is available.

* Promenade sprint follows the paved garden path east toward the playground.
* Dog park dash follows HaBiluim and turns north through the passage into Gan HaBiluim.
* HaYarden run heads north from #94 toward Pinhas Rotenberg.
* Rosh Pina loop heads north from the promenade, turns east at Pinhas Rotenberg and returns along Shaar Yashuv.
* National Park lake loop runs 1,086 metres around the lake through 24 gates. Follow the shore when the next gate is across a bend in the water.
* HaTefutzot sprint heads south for 266 metres through nine gates.
* HaMeri bends follows a winding 443-metre street through 15 gates.
* Jerusalem Boulevard run crosses the northern districts through 21 gates over 733 metres.

Tap the clock to see course options. Visiting another destination ends the current trial and resets any fetch streak. The eight routes have 108 gates in total. Finish the three outer district trials to earn the **Across town** badge.

## Stats & weapons

Choose **Stats & weapons** on the title screen, press **I** in play or tap the level under the life bar. The character screen pauses the action. Choose from 78 weapons and compare reach, stamina cost, damage and attack time. Wild Fangs, Bronze Sword and Reed Bow are available immediately. Level rewards run through level 17. Six weapons unlock by winning duels in the outer districts and at the Safari.

Gain 25 XP for a street enemy, 55 XP for an elite and 30 XP the first time you clear each mission. Bosses award 125–675 XP and finishing Twenty-three Crowns adds 200 more. Each level up to 30 gives one point to spend. Refund all points for free to try another build.

| Attribute | Each point adds |
| --- | --- |
| Vitality | 12 maximum life |
| Endurance | 8 maximum stamina |
| Power | 7.5% attack damage |
| Agility | 4% attack speed and stamina recovery rate |

Each attribute accepts up to ten points. Enemy life and damage increase with your level. Your character, equipment, contracts and records save in this browser when storage is available.

The dog carries 72 weapons in his mouth. He plants his paws before a swing, lunges into a bite and recoils after a shot. Jaw closure and the end of a thrust line up with the hit. The Reed Bow, Siege Bow and Flint Sling attach to a leather harness that follows his shoulders as he runs, jumps and swims. The Winter Orb and Sun Disc float beside him. Photo mode starts on the side that shows the harness when he wears it.

**F**, left click or the touch attack button uses your equipped weapon in Free roam and boss battles. Try the Gate Shield to block during a bash, the Sun Disc to hit on the way back, or the Ember Staff to charge a bolt with a bark. Weapon descriptions explain each special move. Timed games and missions retain their usual bite controls.

| Weapon | Unlock | How to use it |
| --- | --- | --- |
| Kite Saber | 2 | Strike in midair for double damage and a full stamina refund. |
| Glass Rapier | 2 | Time a perfect dodge, then thrust for triple damage. |
| Skipper Knife | 2 | Land a cut, then dodge within 1.2 seconds without spending stamina. |
| Tempo Cutlass | 2 | Land cuts 0.75–1.25 seconds apart to double their damage. |
| Hedge Shears | 3 | Alternate a wide sweep and a narrow snip that deals double damage. |
| Sunrise Glaive | 3 | Open with a wide sweep for double damage against each enemy above 75% life. |
| Anchor Hook | 3 | Pull wildlife into reach. Hit again within two metres for double damage. |
| Wayfarer Khopesh | 3 | Travel seven metres to charge a double-damage swing that costs no stamina. |
| Bloodstone Maul | 4 | Hit back within two seconds to recover half the health you just lost. |
| Mosaic Spear | 4 | Alternate hits closer and farther than 2.5 metres for double damage. |
| Cobalt Buckler | 4 | Block up to half of each incoming blow at two stamina per point of damage blocked. |
| Oxpecker Pike | 4 | Pierce a line of enemies. Each target at 25–75% life takes double damage. |
| Bellows Blaster | 5 | Push enemies back in a cone. Get within two metres for triple damage. |
| Silk Parasol | 5 | Catch an incoming attack just as you open the parasol to regain 25 stamina. |
| Reef Pike | 5 | Thrust as the enemy winds up for triple damage, even through a boss guard. |
| Tram Coil | 6 | Pierce a line of enemies. Targets three to five metres away take triple damage. |
| Briar Mine | 6 | Plant a seed and lure enemies into its blast after 0.9 seconds. |
| Thistle Cannon | 6 | Fire three shots, then bark to reload instantly or wait 1.8 seconds. |
| Mastic Flask | 6 | Bark to place a three-metre pool of resin. It pulses four times in three seconds. |
| Copper Tonfa | 7 | Bank up to three hits. Taking damage releases a four-metre shockwave for 23 damage per charge. |
| Brass Auger | 7 | Keep landing hits to double your attack speed. |
| Jade Rattle | 7 | Land four hits to ward off the next blow automatically. |
| Weaver Shuttle | 7 | Hit to mark a two-metre circle. Strike again from outside it within 3.5 seconds to double the damage. |
| Echo Conch | 8 | Store up to three hits, then bark to release a seven-metre wave. |
| Firefly Rod | 8 | Dodge to release three pulses that hit enemies within four metres as you move. |
| Citrus Press | 9 | Start a hit below a quarter stamina to recover 24 stamina. |
| Saffron Censer | 9 | Land a hit and stay in the circle for three seconds to recover up to 20 life. It recharges in eight seconds. |
| Watchtower Carbine | 9 | Stand still for one second to double the damage of a piercing shot. |
| Jackal Dirk | 10 | Heal with a biscuit to make your next three hits deal double damage without spending stamina. |
| Howl Totem | 10 | Bark, then land a hit for double damage and another bark. |
| Prism Fork | 11 | Spend 10–40 stamina to send a piercing bolt through enemies in a line. |
| Sunstroke Pistol | 11 | Each shot hits harder. After four shots, jump to vent the heat or wait two seconds. |
| Baobab Pod | 11 | Land three pulses, then bark to spend the seeds and restore 20 life. |
| Dusk Hourglass | 12 | Land the first pulse, then move to aim its stronger echo. |
| Gyro Axe | 12 | Land a hit and steer the next three spins through nearby enemies. |
| Orchard Crook | 12 | Land five hits to grow a biscuit. Carry up to three. |
| Thunder Reel | 13 | Dodge to plant or move a trap. Bark to deal 78 damage within four metres of it. |
| Eclipse Dial | 13 | Catch enemies in a ring between 2 and 5.8 metres away. |
| Clocktower Hammer | 14 | Land a bark and a jumping stomp on enemies to charge a triple smash. |
| Frost Mirror | 14 | Start a swing as a blow lands to block it and reflect twice its damage within six metres. |
| Fault Maul | 15 | Slam the ground to send three eruptions forward up to 7.6 metres. |
| Comet Pick | 16 | Bark and jump in either order to charge a triple-damage hit. A paddle counts as a jump. |
| Mamba Blowpipe | 16 | Hit the same target within two seconds to add half the base damage per hit, up to 2.5 times the original damage. |
| Solstice Staff | 17 | Alternate between four seconds of double damage and four seconds of healing nine life per hit. |
| Hornbill Hatchet | 5 | Deal double damage during enemy recovery or a boss stagger. |
| Impala Spurs | 8 | Stomp within three seconds of a hit for triple stomp damage and 25 stamina. |
| Honeyguide Flute | 12 | Three hits plant nectar. Enter the green circle for 16 life and 20 stamina. |
| Fever Dart | 16 | Mark the nearest enemy’s position for a delayed explosion. |
| Opal Plume | Defeat Opal Peacock | Strike and move away. Two more pulses hit for 21 damage each where you stood. |
| Orchid Sickles | Defeat Orchid Mantis | Land up to three cuts, then dodge to spend the banked cuts as free double-damage attacks. |
| Mane Cleaver | Defeat Savanna King | Bark for double damage until you take a hit or three seconds pass. Recharges in eight seconds. |
| Ivory Rampart | Defeat Ivory Matriarch | Land a stomp to absorb 65% of the next blow. Your next bash deals that much extra damage. |
| Acacia Crown | Defeat Thorn Monarch | Hit with a bark to guard for two seconds. Halve the next blow and spray thorns. |
| Stripe Sabres | Defeat Stripe Tempest | Land moving cuts to bank three stripes. Strike from a standstill for 28 extra damage per stripe. |

## Boss hunts and wildlife contracts

Choose **Boss hunts** from the title, Play menu or Objectives. Pick a portrait for a duel. To find an arena yourself, follow a gold crown on the map, then press **B** or tap the challenge button. Each arena is also a **Jump to…** destination.

| Boss | Arena | Soundtrack | What to watch for |
| --- | --- | --- | --- |
| Mother Goose | National Park | Court of Thorns | Dodge charges sideways. Jump the wing sweep and the slam. |
| Glass Scorpion | HaRoe quarry | Glass chimes and frame drums | Move out of venom circles after a sting. |
| Sunset Jackal | Aluf David ruins | Galloping strings and oud | Jump the expanding sun ring and watch for a second rush. |
| Amber Queen | Ben Zvi apiary | Organ waltz | Avoid the amber traps and dodge both stings. |
| Crowned Ibex | Beer Ora ridge | Low horns, strings and hoofbeats | Sidestep a charge. Jump the aftershock or stand between the cracks. |
| Storm Hoopoe | Gan HaEm wind court | Flutes, reeds and thunder drums | Stay inside the blue ring during the gale. |
| The Lake Leviathan | National Park, south basin | Low brass and surging strings | Paddle away from the undertow. Dodge through the blue wave. |
| Copper Cobra | North Foundry | Hand drums and pulsing low strings | Jump the venom bolts or run between the lanes. |
| Moonlit Stag | Moon Grove | Cello, bells and soaring violins | Follow the lights to the blue circle. Stay inside until Moonfall passes. |
| Breakwater Baron | Salt Wharf | Metal percussion, drums and low brass | Jump the rolling tide. Below half life, jump again to clear the second crest. |
| Ashen Owl | West Observatory | High strings and organ | Run to the green center or weave between the rotating beams. |
| Ironhide Boar | Ironwood Mill | War drums, cellos and horns | Jump the rolling logs or leave their lane. Watch for a second log below half life. |
| Glasswing Moth | Lantern Garden | Celesta and strings in a waltz | Keep moving as the buds track you. Get clear of the pink circles before they burst. |
| Basalt Rhino | Basalt Yard | Brass, heavy percussion and violas | Jump clear of the orange tiles. The pattern reverses below half life. |
| Aurora Ray | Aurora Terrace | Harp, cello and high strings | Strafe into the green lanes each time the bands change sides. |
| Vermilion Crane | Bell Pavilion | Bells, flute and strings | Jump on the chime, then land and stand still. Jump again below half life. |
| Eclipse Lynx | Eclipse Gate | Hand drums and low strings | Move into a green gap between the claws. Below half life the gaps rotate for a second strike. |
| Opal Peacock | Givatayim Park | Rising strings, brass and harp | Stand in a green band. Below half life, change bands after the flash. |
| Orchid Mantis | David Park | Violin and drums | Run clear of each pink cross. The next cut targets your new position. |
| Savanna King | Lion Range | Galloping strings and brass | Bark during the Solar Roar countdown or run behind the lion. The safe zone shrinks below half life. |
| Ivory Matriarch | Elephant Yard | Drums, woodwinds and marimba | Jump the moving line of Rift Roll. Below half life, jump again on its return. |
| Thorn Monarch | Acacia Glade | Strings, balafon and horns | Leave the thorn circle. Below half life, return when the centre turns green. |
| Stripe Tempest | Zebra Plain | Galloping strings, drums and brass | Dodge into the green lane. Below half life, switch lanes before the lightning returns. |

The quarry, ruins, apiary, ridge, wind court, foundry, grove, wharf, observatory, mill, lantern garden, basalt yard, aurora terrace, bell pavilion and eclipse gate are fictional arenas connected to the neighborhood streets. The Stag, Owl, Moth, Ray, Lynx, Mantis, Savanna King and Stripe Tempest fights switch to moonlight and restore your chosen lighting when you leave. The Leviathan fight takes place on the lake inside a ring of floating buoys.

The camera locks onto the boss. Use **A/D** to circle and **W/S** to close the gap or back off. The stick does both on touchscreens. Watch the red ground markings before the attack lands.

- The red bar shows life. Each standalone duel starts with full life and two biscuits. **H** restores up to 45 life per biscuit.
- The green bar shows stamina. Dodging costs 28. A well-timed dodge refunds 18. Pause between attacks to recover.
- **Space** sends a bark pulse without moving you. Fill the gold bar under the boss’s life bar to stagger it. Attack during openings for extra damage.
- Each boss changes attacks at half life. Each fight has its own original music. The score changes at half life, with a second movement for Mother Goose and a faster reprise for each of the other bosses. **Boss music** on the hunt screen controls it separately from the main mute button.
- **Retry** restarts the fight. **Menu → Leave arena** returns you to the arena entrance. Defeat Mother Goose to unlock the Lake Gold collar. Each boss has a separate badge for winning without using a biscuit.

**Twenty-three Crowns** challenges you to win all twenty-three fights in order. Carry over your life and biscuits, recovering up to 25 life and one biscuit after each victory. The game saves your best times after four, six, seven, nine, eleven, thirteen, fifteen, seventeen, nineteen, twenty-one and twenty-three wins, including records from earlier versions. Defeat restarts the rush from the first boss.

Open **Wildlife contracts** to travel near any of 78 species. Run under the Caracal’s leap, jump the Eurasian Badger’s earth wave or the Starred Agama’s tail sweep, and sidestep the Mountain Gazelle’s kick. Back away from the Spur-winged Lapwing’s dive. Stay close to the Marbled Polecat to avoid its spray. Back away from the Striped Hyena’s second snap and the White Stork’s three strikes. Sidestep the Arabian Oryx’s horns or the Deathstalker’s venom. Jump the Cape Hare’s zigzag kicks and get close under the Indian Peafowl’s fan.

Jump the Eurasian Otter’s slide. Back away from the Greater Flamingo’s kick and the Fennec Fox’s flanking pounce. Sidestep both dives from the Peregrine Falcon, run forward under the Rose-ringed Parakeet’s seeds or move diagonally to escape the Fire Salamander’s venom.

Jump over the Coypu’s rush and back away from the Great White Pelican’s bill. Sidestep the Greater Egyptian Jerboa’s three landings. Run under the European Roller’s dive, retreat from the Emperor Dragonfly’s spiral and cut diagonally through the Desert Monitor’s spray.

The first eight outer district contracts have three encounters each. Jump over the Common Genet’s tail or the Giant African Millipede’s rush. Back away from the South American Coati’s dirt spray and the Reticulated Giraffe’s swinging neck. Dodge outside the Barbary Sheep’s hook. Sidestep the Secretarybird’s stamps and the Desert Locust’s landing, and move diagonally through the Keel-billed Toucan’s fruit volley.

The six earlier Safari contracts each have three encounter sites. Back away from the Red Panda’s claws, sidestep both Ring-tailed Lemur pounces and dodge the Plains Zebra’s double kick from the side. Jump the Grey Crowned Crane’s low wing sweep, sidestep the Nine-banded Armadillo’s roll and close in under the Malayan Tapir’s water jets.

Eight more Safari contracts span 24 sites. Sidestep the Cheetah’s sprint and the Greater Kudu’s two bounds. Back away from the African Wild Dog’s bite and the Common Ostrich’s kicks. Dodge outside the Cape Buffalo’s curve. Run under the Olive Baboon’s fruit barrage, move diagonally through the Hippopotamus’s splashes and jump over the Nile Crocodile’s tail.

At the Safari, run underneath the Dromedary Camel’s spray, sidestep the Common Warthog and watch for the Serval’s return pounce. Back away from the Red Kangaroo’s double kick and the Southern Cassowary’s raking claw. Jump the Giant Anteater’s sweep. In the outer districts, jump the Red-eared Slider’s turning shell and move diagonally through the Eurasian Jay’s acorns.

The arrow points toward your target. Watch for a warning ring or lane, then attack, bark or land a jump nearby. Each enemy you drive away restores life and gives a biscuit if you have fewer than three. These supplies are separate from the 20 collectible treats. Life gradually returns out of combat. Respawning after a wildlife defeat returns you to the shops at #94. Wildlife pauses during missions, time trials and boss battles.

## Exploring the neighborhood

Choose **Play** for a 60-second round or **Free roam** to explore without a timer. In Free roam, use **Jump to…** to visit any of 142 locations. **Start round** returns to #94 and resets the score for a timed game. Free roam scores do not count toward your best round.

The minimap keeps north at the top and shows nearby traffic. Drag the map to pan. Pinch, scroll or tap **+** and **−** to zoom. At 4× and closer, street names follow the road where there’s space between markers. Choose **Find me** to center on your dog, or **Full map** to see the entire city. The gold arrow shows which way the dog faces. Press **M** to pause, then pick a place or tap a street. Visited places have blue-gray dots and check marks in the list. Pick **Nearest unvisited place** to work toward the City guide badge. The mint marker shows the direction and straight-line distance to your waypoint. In Free roam you can also choose **Jump here** for a named destination.

The [outer districts](map/README.md) add 40 destinations along 121 km of mapped roads and paths in Ramat Gan and neighboring communities. Head north on HaYarden to leave the original neighborhood on foot. For a shorter visit, use **Jump to…** to start on Sderot Jerusalem, HaMeri or Ben Gurion. Visit Givatayim Park, David Park and HaTefuzot Garden for **Garden walk**. Visit all 40 new landmarks for **Beyond HaYarden**.

Follow the entrance road south from National Park or choose **Free roam → Jump to… → Ramat Gan Safari**. Look for zebra, giraffe, gazelle, rhino, wildebeest, oryx, eland, buffalo and ostrich groups along the drive. Watch the lion prides and elephant families, or stop by the ponds for hippos and flamingos. The herds react to the dog and are separate from the wildlife contracts. Walk through the gaps between timber fences or jump over the rails. Swim at the Watering hole, the pond by the visitor centre or Kofer pond. Visit the nine original Safari stops for **Safari field trip**. Find all eight new lookouts for **Animal tracker**, including Little Australia, Goat yard and Monkey grove. Each of the four Safari boss arenas has a gold crown.

Choose **Objectives → Souvenir hunt** for a list of 12 keepsakes. Pick a missing souvenir to travel to the area and follow the map pin. The collection is saved on this device.

Look for **20 dog biscuits** in Free roam. The first is just north of the flower shop. Walk up to a biscuit to collect it. Choose **Nearest treat** on the map for a hint. The orange markers disappear as you find them. Your collection carries over when you jump between places and resets when you start a new game.

* Head north from #94 past the supermarket and the Moshe Dayan junction to the plaza by #73. Turn east across HaYarden to follow the promenade to the shaded playground. Keep going north on HaYarden for Pinhas Rotenberg and the bus shelter by #59.
* South of the shops, turn west onto HaBiluim. Pass the taxi rank and look for the Gan HaBiluim sign between apartment blocks on the north side. Follow the paw prints to the fenced dog run. Farther west is the school crossing.
* Turn east instead for the Neve Yehoshua market and planted roundabout. Continue south on HaYarden for Aluf Sadeh, Peretz Bernshtein and the olive tree at Dani Matt Square.
* For a longer walk, start on Pinhas Rotenberg and head south along Mahanayim, Rosh Pina or Shaar Yashuv to the promenade. Continue north on HaYarden to reach Mishmar HaYarden.
* West of the dog park, follow Sarah Aaronsohn toward Karl Netter and Moshe Dayan. HaBiluim continues past the school to the west garden.
* East of HaYarden, explore the Kinneret shops, follow Arnon past its parking court and turn south for the east garden and Neve Yehoshua. South of Aluf Sadeh, take Sderot Ben Zvi toward Yair and the Masada fork.
* At #73, follow the park path west past HaKongress to the football pitch. Head north through the park to Einstein, then west to Brodezky. At Pinhas Rotenberg, look for the yellow crane over the apartment blocks.
* Take Tel Hai north for the turn onto Nahala, or cross HaYarden for Metula, northern Rosh Pina and Beer Ora. At the south end of the map, follow Masada to Dakar and take the brick-paved Tidhar loop.
* North of Mishmar HaYarden, pass the cash machines and continue to Etzel. Turn west for the Harod footpath.
* East of the garden, loop around HaAliya HaShlishit and HaEm, or head north to the far end of Arnon. In the southwest, walk along Yair past Hagai and Yirmiyahu and take the pedestrian link to West Masada.

In **Free roam**, choose **Jump to… → Football pitch**. Walk into the ball to dribble, or aim at the goal and press **Space** or tap **Bark** to shoot. The camera lifts near the pitch so you can see over the dog. The ball returns to the centre after a goal or when you leave the area. Football is a playground activity with no effect on your round score.

The reachable streets and parks span about 1,230 m north to south and 1,085 m west to east. These distances measure the outer limits of the playable paths. Buildings, planting and fences shape the routes between them.

## Rendering

The game combines scanned street surfaces with a procedural sky, foliage and fur. The sky lights the street, while glass and car paint reflect a filtered capture of the block made once the street has loaded. This keeps the cost of rendering six reflection views out of the game loop. The capture stays fixed as traffic moves. In the outer districts, windows use parallax to show interiors and a street reflection that shifts as you walk past.

The chase camera steers around parked cars and fades leaves at the lens. Pedestrians who step between the lens and the dog fade together with their bags and cups. Passing vehicles fade as they cross the camera’s line of sight. You can still see the car you're jumping onto and its roof as you ride.

In the Safari, look down at **Giraffe lookout** for hoofprints, cropped grass and loose straw. Short shadows follow the herds’ feet and bellies. In town, look along the curbs for iron drains, utility covers, patched asphalt and tree surrounds. The park entrance has planted beds, and weathered timber and shoreline rocks edge the lake. Beyond the trees, a distant skyline suggests the surrounding city. The towers are illustrative and fade with the weather.

At **Football pitch**, the court markings follow the worn acrylic surface. The nets sag between their ties, and the seams on the ball rotate as you kick it. The land arenas have carved stone and brass braziers. Light from the flames warms the insides of the bowls.

The hedges along the park approaches use rounded, irregular crowns with individual leaves at close range. Their bases cast a soft shadow on the verge. The lawns combine a scanned surface with clusters of tapered blades. Leaves drift down from nearby trees and scatter when you bark or run through them. Daisies grow in patches on the turf. The dog parts the blades as he runs. They spring back along his trail. The renderer reuses small patches around the camera and reduces the blade count in the distance. Paths, water and play surfaces stay clear, and the grass is cut short over boss markings. **Reduce motion** stops the wind in the grass and leaves.

The approach draws on [an instanced Three.js grass demo](https://al-ro.github.io/projects/grass/), [Eric Wohllaib’s GDC talk on procedural grass](https://www.gdcvault.com/play/1027033/Advanced-Graphics-Summit-Procedural-Grass) and [GPU Gems on vegetation animation and shading](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis).

The player dog uses a sculpted head with a separate animated jaw, folded ears and a curled tail. A small grid of coat colors sampled from a reference photo follows the contours of the face. The original photos are not bundled with the game. The body, ruff and tail each have a different fur length and direction. The legs use the same strand positions on each animation frame so the fur moves with the skin. In photo mode, choose **Look here** and zoom in to see the grizzled muzzle, folded ear edges and reflections in his eyes.

On supported GPUs, a half-resolution HDR pass estimates contact shadows and reflected color from nearby surfaces. It keeps depth alongside the color so the full-resolution image can preserve fine edges. A final pass blends four scales of highlight glow and applies tone mapping. The title camera and photo mode soften the foreground and background after lighting, keeping the dog's coat in focus. This extra pass switches off during play. Touch devices use smaller shadow maps and fewer depth samples.

The implementation draws on the Three.js guides to [physically based materials](https://threejs.org/docs/pages/MeshStandardMaterial.html), [filtered environment maps](https://threejs.org/docs/pages/PMREMGenerator.html) and [post-processing](https://threejs.org/manual/pages/post-processing.html), plus McGuire, Mara and Luebke’s [Scalable Ambient Obscurance](https://research.nvidia.com/publication/2012-06_scalable-ambient-obscurance).

On a clear day in Free roam, choose **Jump to… → Lake swim** to see swifts banking over the water. At golden hour and in moonlight, fireflies drift above the taller grass and rise out of the dog’s way. Rain and reduced motion hide both effects.

Golden hour lowers the sun and warms the sky, fog and direct light. Moonlight brings out stars, lit apartment windows and pools of light under streetlamps. On supported GPUs, headlights sweep over nearby surfaces as traffic turns, light from storefronts spills onto the sidewalk, and puddles and the lake reflect nearby objects using the scene depth buffer. Reflections fade at the edges of the screen. The lake also uses distance to the shore to tint the shallows, with overlapping wind ripples and rain rings.

### How the street is lit

* Vehicle paint uses [a clear coat](https://threejs.org/docs/pages/MeshPhysicalMaterial.html) over the base color. The glass reflects more light at grazing angles, following the [Fresnel model in Filament](https://google.github.io/filament/main/filament.html). Shop displays, blinds, balcony laundry and recessed apartment entrances add depth behind the glazing.
* Sunlight shines through leaf clusters, with shading based on [SpeedTree’s card normals](https://docs.unity.com/en-us/speedtree-modeler/10/card-generator-properties) and [GPU Gems 3 on vegetation](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis). Distant blocks fade into haze that varies with viewing direction and distance. The approximation draws on [Hillaire’s atmospheric rendering work](https://sebh.github.io/publications/egsr2020.pdf) and [PBRT on transmittance](https://pbr-book.org/4ed/Volume_Scattering/Transmittance).
* Two sun shadow maps cover different distances. The near map follows the action, and the wider one caches static scenery between moves, streaming updates and demolition. The projections move in [whole shadow texels](https://learn.microsoft.com/en-us/windows/win32/dxtecharts/common-techniques-to-improve-shadow-depth-maps) to reduce shimmer. The contact filter limits dark halos around thin objects and across depth changes using ideas from [Intel XeGTAO](https://github.com/GameTechDev/XeGTAO#thickness-heuristic) and [AMD CACAO](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/combined-adaptive-compute-ambient-occlusion/#edge-aware-blur).
* The ground shader places dust near curbs and polished tire tracks along traffic routes. Static geometry is grouped by material and area so [Three.js can skip groups outside the camera view](https://threejs.org/docs/pages/Frustum.html).
* Beyond the wider shadow map, a second channel in the road texture provides projected building and tree shade. The road shader blends this in near the border of the wider map using the [sunlight direction](https://threejs.org/docs/pages/DirectionalLight.html).
* Apartment walls use the horizontal direction of each facade for plaster grain. Rain streaks and darker bases draw on [Dorsey, Pedersen and Hanrahan’s work on runoff](https://www.cs.jhu.edu/~misha/ReadingSeminar/Papers/Dorsey96b.pdf). The renderer skips distant batches of small details while retaining building silhouettes and road surfaces.

### Frame-rate benchmark

Run `npm run benchmark` with Chrome installed, or set `CHROME` to its executable. To compare another compatible bundle against the same local map and assets, run `npm run benchmark -- /path/to/game.js`. Run the two versions separately on the same machine.

The benchmark disables Chrome’s frame cap and measures 240 animation frames per scene at 1600 × 900 after a warmup. It visits HaYarden, Ben Gurion, Oryx ridge and the Thorn Monarch encounter. Overall FPS is total frames divided by total measured time. The median and 90th percentile show typical and slower frame times. Normal play still follows the display refresh rate.

### Loading and the build

`index.html` loads `assets/game.js`. The street generator does not ship with it. `npm run build` runs the generator once in Chrome and stores the result in `assets`, which is committed so GitHub Pages can serve it as is. Keep `map/districts.pack`, `music` and `portraits` alongside `assets` when deploying. Run the build after changing anything in `src`.

```sh
npm ci
CHROME=/path/to/chrome npm run build
```

* `src/game.js` holds the game and the generator, and `src/three.js` the parts of Three.js it uses. `build.mjs` drops code that only the generator reaches.
* `src/street/record.js` writes the generated street into gzipped packs. Each pack stores a shape once, followed by its placements.
* `src/street/worker.js` downloads packs and merges placements into vertex buffers away from the main thread. `src/street/restore.js` adds the nearest pieces first and releases small details once they are far behind.
* Play unlocks when the area around the title view is ready. Full-size textures and baked ground shade start loading alongside distant buildings. The game decodes up to four full-size images at once, keeps their previews visible until each swap, and captures reflections once the block is in place.
* Opaque surfaces without textures share one material. Each vertex points to its color, finish and glow in a small palette texture.

## Street details and sources

The map includes 749 building footprints in the original neighborhood, 251 more around National Park and 4,603 in the [outer districts](map/README.md). A few building edges are set back to clear the modeled sidewalks and traffic lanes. Where the outer districts meet the older arenas, the game trims five footprints and omits two backdrop buildings to keep the fight areas clear. Roads and building footprints use map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the Open Database License. Google Street View provided visual references from different years. The game contains no Street View photographs. The people, license plates, shop interiors, prices, opening hours and signal timing are fictional.

Pedestrians use animated skeletons with independent walking, turning and idle movements. The 20 pedestrian designs vary in face shape, hairstyle, build, clothing and footwear. Shoppers, shopkeepers and delivery riders have different outfits and accessories. The fleet includes sedans, wagons, hatchbacks, crossovers, vans, taxis and scooters. Drivers respond to traffic signals, occupied crossings, traffic ahead and debris. Engine and tire sounds change with each nearby vehicle's speed, distance and direction.

### Street View references

The August 2022 views [outside #94](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=32.0603512%2C34.828215&heading=277&pitch=-6&fov=90), [toward the crossing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=32.0604475%2C34.8282199&heading=218&pitch=-6&fov=90) and [looking north](https://www.google.com/maps/@?api=1&map_action=pano&pano=31qGWz1qQR9ouOLAyjv6pg&heading=325&pitch=-6&fov=90) guided the nose-in parking, shade tree, delivery scooters and mix of vehicle types.

On northern HaYarden, the [August 2022 view at number 73](https://www.google.com/maps/@?api=1&map_action=pano&pano=GBjzC79IehPsACRSBVfkdA&heading=274&pitch=-5&fov=90) shows a paved square, a low stone planter, seating and bollards. The [northbound view](https://www.google.com/maps/@?api=1&map_action=pano&pano=y3UCGBc5UPmWA2R5OdNalg&heading=18&pitch=-5&fov=90) shows paired streetlights and flags. The [supermarket frontage at number 92](https://www.google.com/maps/@?api=1&map_action=pano&pano=3zZUohC8BTuRRjzHXGMgYg&heading=330&pitch=-5&fov=90) informed the handrail, bench and municipal bin. Event posters and the blue civic flag design are fictional.

At the northern junction, [Moshe Dayan](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=32.0614672%2C34.8281798&heading=270&pitch=-6&fov=90) (November 2011) and [Ben Eliezer](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=32.0614349%2C34.8287988&heading=86&pitch=-6&fov=90) show the transition from an undivided street to a planted median.

The side streets draw on Google Street View at [47 HaBiluim](https://www.google.com/maps/@?api=1&map_action=pano&pano=-TLke87HYFtvNk6eC3fDyw&heading=270&pitch=-5&fov=90) (October 2018) and [58 HaBiluim](https://www.google.com/maps/@?api=1&map_action=pano&pano=pr0rnHzEimRjW3Y1ymrgUw&heading=270&pitch=-5&fov=90) (August 2022) for the taxi rank, curved canopies, lamps and hedges. [4 Neve Yehoshua](https://www.google.com/maps/@?api=1&map_action=pano&pano=7t8Pxeb5q8pR5btE1hyDAA&heading=90&pitch=-5&fov=90) and [8 Neve Yehoshua](https://www.google.com/maps/@?api=1&map_action=pano&pano=lAfGdKjNX_Pal213UW5MQQ&heading=100&pitch=-5&fov=90) (August 2022) informed the arched guardrails, reddish sidewalks, market and planted roundabout. Parking is simplified to fit the playable road widths.

The southern approach uses [HaYarden 96](https://www.google.com/maps/@?api=1&map_action=pano&pano=XDF2-aQaL1Q1eDUxulR_3Q&heading=187&pitch=-5&fov=90) and [HaYarden 98](https://www.google.com/maps/@?api=1&map_action=pano&pano=FJL_J8cO5fRErSJP6u0P3Q&heading=266&pitch=-5&fov=90) from August 2022 for the paired green lamps with flags, arched railings, courtyard steps and road arrows. [The approach to junction 79](https://www.google.com/maps/@?api=1&map_action=pano&pano=sYcAZs7aaWOUjgZkd0fRxQ&heading=199&pitch=-5&fov=90), [Aluf Sadeh](https://www.google.com/maps/@?api=1&map_action=pano&pano=gioOLAermtqL6P63AQcEyg&heading=175&pitch=-5&fov=90) and [the view back north](https://www.google.com/maps/@?api=1&map_action=pano&pano=4UiZ1ng8ztJs05x5PyYpsA&heading=354&pitch=-5&fov=90) show low construction fences, advertising panels and bowl planters. [Peretz Bernshtein](https://www.google.com/maps/@?api=1&map_action=pano&pano=et4Vl6yLibUKlEgFHgvl6A&heading=192&pitch=-5&fov=90) in September 2022 shows white walls and narrow cypresses beyond the junction. The municipal emblem, project artwork and exact positions are approximations.

### HaYarden north through Pinhas Rotenberg

The model uses original geometry and artwork. Street View supplied visual observations from different years, so the furniture, planting, signs and parking represent an approximate streetscape.

- [Northbound boulevard, October 2018](https://www.google.com/maps/@?api=1&map_action=pano&pano=5EKtsVtq5V5_lwQTZSrNkQ&heading=7&pitch=-5&fov=90) and [median farther north](https://www.google.com/maps/@?api=1&map_action=pano&pano=0uDubLD1_7zrjc7ols5Jlw&heading=20&pitch=-5&fov=90) show date palms, low shrubs, green paired lamps, lattice poles and distribution lines.
- [East sidewalk, October 2018](https://www.google.com/maps/@?api=1&map_action=pano&pano=Bj7Gn-x7_O6_ygJkbFSotA&heading=94&pitch=-5&fov=90) shows the bottle collection cage decorated with metal sunflowers, a gray electrical cabinet and a low garden wall.
- [Bus stop by number 59, October 2018](https://www.google.com/maps/@?api=1&map_action=pano&pano=SCsTP0O4nf6ND6jIozwaiQ&heading=123&pitch=-5&fov=90) shows a glass shelter, silver bench, yellow route flag and blue Hebrew poster. The game poster advertises a fictional summer concert.
- [West arm of Pinhas Rotenberg, August 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=XOe-GGlqmYKnUSVkpuo_EQ&heading=272&pitch=-5&fov=90), [corner](https://www.google.com/maps/@?api=1&map_action=pano&pano=FxOCBWL7m9QEqp7EGczBeQ&heading=86&pitch=-5&fov=90) and [east arm](https://www.google.com/maps/@?api=1&map_action=pano&pano=dHpErORvCioHj1N53K2phQ&heading=98&pitch=-5&fov=90) show green street signs, short gray bollards, curbside parking, garden walls and mature trees.

### Western HaBiluim and the school crossing

Google Street View panoramas from August 2022 informed the streetscape. Building coordinates and road alignment use OpenStreetMap. Furniture positions, cars, sign artwork and plantings are approximations. No panorama imagery is embedded.

- [39 HaBiluim, looking west](https://www.google.com/maps/@?api=1&map_action=pano&pano=EpPzEeAVemek4jOaPpAAeQ&heading=287&pitch=-5&fov=90) and [46 HaBiluim, looking south](https://www.google.com/maps/@?api=1&map_action=pano&pano=FUdN5YMLNLi_oSwHunZhRw&heading=194&pitch=-5&fov=90) show the nose-in bays, parking notices, flower pots and bench.
- [37 HaBiluim, the bend](https://www.google.com/maps/@?api=1&map_action=pano&pano=qfM4BEQh4-WVKlG6PNK1eQ&heading=287&pitch=-5&fov=90) shows parallel parking, timber utility poles, overhead wiring and curved lamps.
- [44 HaBiluim, looking west](https://www.google.com/maps/@?api=1&map_action=pano&pano=hWrOcTZDIS9DqkW9cdsFHg&heading=288&pitch=-5&fov=90) and [42 HaBiluim, looking southeast](https://www.google.com/maps/@?api=1&map_action=pano&pano=7ZZz53CIb6q0Tjaz05Hy8g&heading=135&pitch=-5&fov=90) show the school’s blue fence, clipped greenery, tall conifers, children warning sign, pedestrian guardrails and a parking gate across the road.
- [33 HaBiluim, looking west](https://www.google.com/maps/@?api=1&map_action=pano&pano=tGlZ6wXU5Ddk-QK0AaHiFQ&heading=288&pitch=-5&fov=90) shows tactile paving, a zebra crossing and bins.

### Peretz Bernshtein and the Ben Zvi roundabout

- [North approach, September 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=Wzlj4rya-P86QrthED553g&heading=200&pitch=-5&fov=90) shows the steel lattice transformer, wires, utility cabinets and dark green single lamps.
- [Roundabout, September 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=NAoCj9N8aUVthkkr5XzwbA&heading=188&pitch=-5&fov=90) shows black and white curbstones, blue traffic signs, a low round monument with a tilted blue plaque, pale gravel, flowering beds and a spreading silver-green tree.
- [South exit, June 2020](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDa3b7NRQ&heading=191&pitch=-5&fov=90) and [looking north, June 2020](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDa3eqdDg&heading=8&pitch=-5&fov=90) show parking set back behind the east walk, a metal fence and flowering shrubs.
- [Further south, September 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=0ciACz-AKnFuc1pKEXHVBw&heading=203&pitch=-5&fov=90) shows the clipped western hedge with stone edging and bougainvillea.

[OpenStreetMap roundabout](https://www.openstreetmap.org/way/391605663) and [southbound street](https://www.openstreetmap.org/way/221453124) provide alignment. The scenery uses original geometry and textures. Plant species, dimensions and parking placement are approximate. The plaque uses local street names because its inscription was illegible.

### Mahanayim and Rosh Pina

August 2022 Street View observations informed the street furniture. Original procedural geometry approximates the plants, residential forecourts, signs and parking. The game makes room for two-way traffic on both roads.

- [Mahanayim at Pinhas Rotenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=CMhyWkUd-V813f9cnZy7IQ&heading=355&pitch=-5&fov=90) and [the southbound view](https://www.google.com/maps/@?api=1&map_action=pano&pano=91ofxz0DeosHFDHVpWnngA&heading=180&pitch=-5&fov=90) show zebra stripes across the mouth, yellow tactile paving, a lattice lamp post, narrow walks and parallel parking.
- [Mahanayim 5](https://www.google.com/maps/@?api=1&map_action=pano&pano=kbCnozieopKTafslqWlrpA&heading=187&pitch=-5&fov=90) and [the cul-de-sac](https://www.google.com/maps/@?api=1&map_action=pano&pano=Witsc7J3H3Xy9_4_M7zByw&heading=167&pitch=-5&fov=90) show long garden walls, broad tree canopies and a narrow pedestrian passage beyond the parking.
- [Rosh Pina at Pinhas Rotenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=LPs90oeuOTjfLKRhnJA1hg&heading=355&pitch=-5&fov=90) shows pale short bollards near the crossing. [The southern bend](https://www.google.com/maps/@?api=1&map_action=pano&pano=RBzm1_3i3a_6TpCmXnK2xw&heading=191&pitch=-5&fov=90) leads to the footpath.
- [Rosh Pina 24](https://www.google.com/maps/@?api=1&map_action=pano&pano=PsLdrsb1RKj4Pz4-hSg02w&heading=264&pitch=-5&fov=90) shows the terracotta-tiled bungalow with a walled patio, iron gate, pots, scooter and blue shade. [Looking north](https://www.google.com/maps/@?api=1&map_action=pano&pano=PsLdrsb1RKj4Pz4-hSg02w&heading=352&pitch=-5&fov=90) reveals overhead wires and reserved parking. [The opposite sidewalk](https://www.google.com/maps/@?api=1&map_action=pano&pano=Y3L9oNF89H2bZ0YX-y7Hfw&heading=91&pitch=-5&fov=90) has low stone garden walls and marked driveway clearances.

### Kinneret and Arnon

The August 2022 Street View references below informed original models, signs and materials. Frontage dimensions follow OpenStreetMap. Business names and product displays are approximate, and no panorama imagery is embedded.

- [7 Kinneret](https://www.google.com/maps/@?api=1&map_action=pano&pano=IOZ1TTTJyJucuM_pzVI1Iw&heading=180&pitch=-6&fov=94) shows a zebra crossing, cylindrical bollards, rose paving and neatly clipped hedges on stone bases.
- [6 Kinneret](https://www.google.com/maps/@?api=1&map_action=pano&pano=YGWVJYQDbKIigeIS2Beu1w&heading=180&pitch=-6&fov=94) shows horizontal timber screens, white garden walls and a palm above the roofline.
- [4 Kinneret](https://www.google.com/maps/@?api=1&map_action=pano&pano=VaWaLk0kswgXwB4jbchsRg&heading=225&pitch=-6&fov=94) shows the supermarket's wraparound black frontage, display racks and corner bollards. [3 Kinneret](https://www.google.com/maps/@?api=1&map_action=pano&pano=UupRrgMFpfvGe53DHOza-g&heading=260&pitch=-6&fov=94) shows the red hardware awning, multicolored fascia and butcher shop.
- [1 Kinneret](https://www.google.com/maps/@?api=1&map_action=pano&pano=oQoBwoSHaxzw5Y8-qdUHuw&heading=2&pitch=-6&fov=94) shows perpendicular parking and scooters. The game places the parking bays on the east side, leaving space to walk in front of the shops.
- [4 Arnon](https://www.google.com/maps/@?api=1&map_action=pano&pano=xEN5ugAApI9jiVbzFFpNZg&heading=270&pitch=-6&fov=94) shows the computer store and adjacent closed shutters.

### Sarah Aaronsohn and Karl Netter

The route follows OpenStreetMap contributors’ [Sarah Aaronsohn](https://www.openstreetmap.org/way/40052357) and [Karl Netter](https://www.openstreetmap.org/way/40048895), with openings for [the service drive](https://www.openstreetmap.org/way/1287308434), [the eastern footpath](https://www.openstreetmap.org/way/818354162) and [Gan HaBiluim’s western walk](https://www.openstreetmap.org/way/816892407).

August 2022 Street View locations along the route include [the HaBiluim approach](https://www.google.com/maps/@?api=1&map_action=pano&pano=8UvJ_G_HnKMFb1EY232gow&heading=2&pitch=-6&fov=95), [the bend at 51 Sarah Aaronsohn](https://www.google.com/maps/@?api=1&map_action=pano&pano=Rd-a7AdJA1Dnz0hO0Bo73A&heading=280&pitch=-6&fov=95), [the garden frontage](https://www.google.com/maps/@?api=1&map_action=pano&pano=_WMxkweT84O60UFigyWUPg&heading=280&pitch=-6&fov=95), [the turn onto Karl Netter](https://www.google.com/maps/@?api=1&map_action=pano&pano=y9HR44NOMaFs4mgtGm3J7g&heading=14&pitch=-6&fov=95) and [the approach to Moshe Dayan](https://www.google.com/maps/@?api=1&map_action=pano&pano=dMlBXKPCQy4zDe5Q-9YACQ&heading=14&pitch=-6&fov=95).

Street View metadata supplied the locations and dates. Photographs of [53 Sarah Aaronsohn](https://img.yad2.co.il/Pic/202603/25/2_2/o/y2_1pa_010932_20260325203320.jpeg) and [44 Sarah Aaronsohn](https://grupin.co.il/wp-content/uploads/2021/06/image-0047.jpg) informed the clipped hedges, green lamps, bins and mature tree canopy. The game approximates street furniture, crossings and planting, omits the parking row to keep the lanes clear, and embeds no photographs.

### Sderot Ben Zvi and Yair

The model follows [Ben Zvi](https://www.openstreetmap.org/way/1068927353), [Yair](https://www.openstreetmap.org/way/81812038) and the [Masada fork](https://www.openstreetmap.org/way/674591486). The following Google Street View panoramas are from August 2022.

- [9 Ben Zvi](https://www.google.com/maps/@?api=1&map_action=pano&pano=2r4rumuzfxZvgprpA87Xnw&heading=291&pitch=-5&fov=90) and [5 Ben Zvi](https://www.google.com/maps/@?api=1&map_action=pano&pano=qj9Qy9dNw1MYmfwTYAkxVw&heading=291&pitch=-5&fov=90) show low walled gardens, mature shade trees, metal gates and a tall palm.
- [Ben Zvi facing Yair](https://www.google.com/maps/@?api=1&map_action=pano&pano=rKtdh771St5GSGBk1yVwVQ&heading=294&pitch=-5&fov=90) and [Masada](https://www.google.com/maps/@?api=1&map_action=pano&pano=iKpnq9Ah0Qu5n90r9Fb-7Q&heading=227&pitch=-5&fov=90) show a zebra crossing, date palms, white bollards, blue and coral recycling containers, a green street blade and a blue one-way sign.
- [49 Yair](https://www.google.com/maps/@?api=1&map_action=pano&pano=SHAvj38xztShhZn1cKNBcg&heading=308&pitch=-5&fov=90) and [45 Yair](https://www.google.com/maps/@?api=1&map_action=pano&pano=0XFvglLNj5yL5nY1ewFISg&heading=274&pitch=-5&fov=90) show utility poles with lamps, white pickets, green wheelie bins and trailing flowers.
- [Yair sports club](https://www.google.com/maps/@?api=1&map_action=pano&pano=ppvgqWKwWEqvZxYxTg0Jfg&heading=249&pitch=-5&fov=90) has timber edging, a martial arts board and slender cypresses opposite.
- [60 Yair approaching Aluf David](https://www.google.com/maps/@?api=1&map_action=pano&pano=WlUtZj9XX9OMP9PjPf_BBQ&heading=237&pitch=-5&fov=90) shows reed fencing, a colorful meadow mural and a pedestrian crossing.

Signs and the mural are original artwork. Wording, garden boundaries, planting and crossing placement are approximate.

The parking court off Arnon follows the [service drive](https://www.openstreetmap.org/way/391605667) and [parking aisle](https://www.openstreetmap.org/way/391605669). The bays, trees and hedge openings are approximate.

### Avner Meir and the east end of Einstein

The August 2022 Street View panoramas show a mix of redevelopment and mature planting. The model represents that period, including temporary construction. The mural is original artwork.

- [Avner near Rotenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=OCuEg102AdcYu4U-HsAvwg&heading=180&pitch=-5&fov=90) shows metal scaffolding, hoarding and pallets of masonry. Stacks sit behind the sidewalk in the game to keep traffic clear.
- [The Einstein junction](https://www.google.com/maps/@?api=1&map_action=pano&pano=w2-fiH9zIsDMO3zRaSmwVQ&heading=182&pitch=-5&fov=90) has a blue water manifold, red standpipe, no-entry sign, palms and clipped hedge. [The southern footpath](https://www.google.com/maps/@?api=1&map_action=pano&pano=VCyYWTRpgyNAAWL_vNPXYw&heading=195&pitch=-5&fov=90) has three yellow-banded bollards and dense shade.
- [Einstein 15](https://www.google.com/maps/@?api=1&map_action=pano&pano=wCOuoLBfF3khtTBPc0z1Xg&heading=108&pitch=-5&fov=90) shows the low green park railing. [Einstein 19](https://www.google.com/maps/@?api=1&map_action=pano&pano=3_Z6_dwJjHNMaK9vPQE2KA&heading=87&pitch=-5&fov=90) and [Einstein 23](https://www.google.com/maps/@?api=1&map_action=pano&pano=ZBuwk8YF5j0BBdDuxi2tyQ&heading=90&pitch=-5&fov=90) show short bollards, modest curved lamps, young trees and south-side parking.
- [The kindergarten at Einstein 21](https://www.google.com/maps/@?api=1&map_action=pano&pano=FfYEZaF1oaX1vOWlg8FGBQ&heading=179&pitch=-5&fov=90) has a long blue painted enclosure and shade cloth beneath tall trees.

### Western Pinhas Rotenberg and Brodezky

Seven Google Street View panoramas from August 2022 informed the street details below. OpenStreetMap ways 503136330, 183252840 and 183252841 provide the alignments. No Street View imagery is embedded. Signs, equipment, vegetation and parking are approximations. The in-game westbound road uses parallel parking on both sides to preserve a clear moving lane.

- [50 Pinhas Rotenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=RRH-UpZRJdWpBM1lxw5mzg&heading=279&pitch=-6&fov=93) shows established shade trees, silver bollards and landscaped apartment entrances.
- [47 Pinhas Rotenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=b3jO4-XfTEfrBo_LOPgQ7g&heading=277&pitch=-6&fov=93) and [41 Pinhas Rotenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=5KpFbxMVksA39XAO2Arn_g&heading=277&pitch=-6&fov=93) show cranes, stone garden borders, timber screens, overhead lines and parked cars.
- [35 Pinhas Rotenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=9dEaDtFIbUAVjh8cLdE1NA&heading=208&pitch=-6&fov=93) shows the Brodezky entrance with red and white curbs, yellow parking notices, scooters, bins and an unstriped intersection.
- [29 Pinhas Rotenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=jODogNH6-S7jD15kfgs2tw&heading=277&pitch=-6&fov=93) shows low green iron railings, utility poles and driveways.
- [4 Brodezky](https://www.google.com/maps/@?api=1&map_action=pano&pano=uUXUHIV7ExDkEg0hP6KZ5w&heading=187&pitch=-6&fov=93) and [7 Brodezky](https://www.google.com/maps/@?api=1&map_action=pano&pano=GUvCWCL4fZXaJEB_lCfozg&heading=187&pitch=-6&fov=93) show one-sided painted bays, dense gardens, low boundary walls and a second yellow parking sign.

### Dakar and the Tidhar loop

[OpenStreetMap Dakar](https://www.openstreetmap.org/way/59327079) and [Tidhar](https://www.openstreetmap.org/way/59327088) define the axes. Each is mapped as a paved living street with a 30 km/h limit. Tidhar is one-way. Reference panoramas below are from Google Street View, August 2022.

- [Dakar entrance](https://www.google.com/maps/@?api=1&map_action=pano&pano=sW0V_UmFGIyx8VVO60KAJA&heading=156&pitch=-5&fov=90) and [11 Dakar](https://www.google.com/maps/@?api=1&map_action=pano&pano=IVf2XwD4bfYN8XM77osxxQ&heading=181&pitch=-5&fov=90) show the canopy, square tree pits, cream stone walls, small green number plaques, gates and flowering vines.
- [14 Dakar](https://www.google.com/maps/@?api=1&map_action=pano&pano=R2wAtgcPq8W4wfi7T4A1yA&heading=190&pitch=-5&fov=90) and [22 Dakar](https://www.google.com/maps/@?api=1&map_action=pano&pano=FC8-_9pOfCxs-O9NKCh4og&heading=201&pitch=-5&fov=90) show the palms, private driveways, green flag lamps and the parking court beside the garden.
- [2 Tidhar](https://www.google.com/maps/@?api=1&map_action=pano&pano=d1MbrDlmHRSLYH589RZZnA&heading=72&pitch=-5&fov=90) and [12 Tidhar](https://www.google.com/maps/@?api=1&map_action=pano&pano=XvG3ZWU_Pn1I3ZbmatbSqA&heading=199&pitch=-5&fov=90) show stone frontages with garage doors, palms, drains and clipped shrubs in planting beds.
- [33 Tidhar](https://www.google.com/maps/@?api=1&map_action=pano&pano=6v5atOkeSJ3oLNe1rj8Ijw&heading=213&pitch=-5&fov=90) and [43 Tidhar](https://www.google.com/maps/@?api=1&map_action=pano&pano=DIFHoE3x90WFnwXm1nw2Nw&heading=277&pitch=-5&fov=90) show curved lamp brackets, shaded parking and green house numerals.

Landscaping, house-number placement, flag designs and parking bays are approximations in original geometry and textures.

### HaYarden north to Etzel, Harod and the connecting passages

The road extension follows OpenStreetMap ways [30452017](https://www.openstreetmap.org/way/30452017), [503136324](https://www.openstreetmap.org/way/503136324) and [1534666662](https://www.openstreetmap.org/way/1534666662). [Harod](https://www.openstreetmap.org/way/189510886) continues as a [footpath](https://www.openstreetmap.org/way/221453103). The other walking links use ways [487510779](https://www.openstreetmap.org/way/487510779), [487510780](https://www.openstreetmap.org/way/487510780) and [817332763](https://www.openstreetmap.org/way/817332763). Building footprints and streets come from © OpenStreetMap contributors, under the [Open Database License](https://www.openstreetmap.org/copyright).

August 2022 Street View informed the original street details.

- [HaYarden 39](https://www.google.com/maps/@?api=1&map_action=pano&pano=eu14Jlolc0S07ov-YixnlQ&heading=80&pitch=-5&fov=90) and [the bank frontage](https://www.google.com/maps/@?api=1&map_action=pano&pano=GBNvofUd6aA9oFc29EUnZA&heading=51&pitch=-5&fov=90) show red panels, two cash machines, a white fascia, slender green vertical strips, a bench and scooters.
- [HaYarden at Etzel](https://www.google.com/maps/@?api=1&map_action=pano&pano=kPxLviodhqoMumQZCOK5yQ&heading=357&pitch=-5&fov=90) and [looking east along Etzel](https://www.google.com/maps/@?api=1&map_action=pano&pano=ozkcpxYO1Wti34vfn-Vy6A&heading=91&pitch=-5&fov=90) show a signalized junction, broad pedestrian crossings, double center lines and tree-lined sidewalks.
- [Harod at Yud Alef BeAdar](https://www.google.com/maps/@?api=1&map_action=pano&pano=nNCHUJRIevRRlUnvEXVaKg&heading=266&pitch=-5&fov=90) shows red pavers and parallel parking.

The game simplifies stairs into a walkable connection. Building heights without survey data, shop panels, traffic and signal timing are approximations.

### Southwest residential loop

The extension follows OpenStreetMap [Yair](https://www.openstreetmap.org/way/59327080), [Masada](https://www.openstreetmap.org/way/81812043), [Hagai](https://www.openstreetmap.org/way/59327076), [Yirmiyahu](https://www.openstreetmap.org/way/59327073) and [Aluf David](https://www.openstreetmap.org/way/45668055). The [western pedestrian link](https://www.openstreetmap.org/way/1414471546) connects Yair and Masada. Villa heights and roof types are estimated where OSM lacks detail.

Five Google Street View panoramas from August 2022 guided the original street details.

- [27 Yair](https://www.google.com/maps/@?api=1&map_action=pano&pano=hVd1nBpSU2VTxWk8SKYhhg&heading=245&pitch=-5&fov=90) shows a slatted metal gate, clipped hedges and concrete utility poles with curved streetlights.
- [34 Yair](https://www.google.com/maps/@?api=1&map_action=pano&pano=2Ryo5SrqamHLDcrZJHaWZA&heading=252&pitch=-5&fov=90) shows paired green street signs, wheelie bins and the pedestrian link opposite Yirmiyahu.
- [12 Hagai](https://www.google.com/maps/@?api=1&map_action=pano&pano=iW8rP6n-X8L1EDmUuGdGQQ&heading=345&pitch=-5&fov=90) and [12 Yirmiyahu](https://www.google.com/maps/@?api=1&map_action=pano&pano=FXy7Kl0wFGV4NGO_S9HDCw&heading=344&pitch=-5&fov=90) show narrow red paving, parked cars on the west side, overhead wires and shaded garden walls.
- [35 Masada](https://www.google.com/maps/@?api=1&map_action=pano&pano=pBngcIZFbc9oTBSxVItjBA&heading=70&pitch=-5&fov=90) shows white walls, tall palms, parked cars on the south side and gated gardens.

The western Masada paving is offset south by up to 3 m to fit between the mapped garden properties and keep the northern walk clear.

### Eastern Neve Yehoshua, HaAliya HaShlishit and Arnon

OpenStreetMap ways 59327090, 43888246, 43888247 and 430430511 form the southern walking loop. The Arnon extension uses [Arnon](https://www.openstreetmap.org/way/59327061), its [short spur](https://www.openstreetmap.org/way/391605666) and [the paved garden approach](https://www.openstreetmap.org/way/486986912). A short modeled passage continues [the walkway off Neve Yehoshua](https://www.openstreetmap.org/way/486986917) into the east garden. Building heights without OSM level counts and scenic details are estimates. Street View images are not embedded.

- [29 Neve Yehoshua](https://www.google.com/maps/@?api=1&map_action=pano&pano=CEro86Fojsb8oOX43LNO0A&heading=105&pitch=-6&fov=93) shows the bowed green corner rails, greenery, parking and utility hardware.
- [4 HaAliya HaShlishit](https://www.google.com/maps/@?api=1&map_action=pano&pano=FUowXvknFsPMcK0eZjvVCQ&heading=180&pitch=-6&fov=93) shows wires, young street trees, rose paving and parked cars alongside the western curb.
- [Stop Street](https://www.google.com/maps/@?api=1&map_action=pano&pano=OR-ZSoDLwFd5UFcZEJSqtA&heading=179&pitch=-6&fov=93) shows a slatted bench under mature shade trees and a clipped roadside hedge. [31 HaEm](https://www.google.com/maps/@?api=1&map_action=pano&pano=NFV7lScRhIr9mF7Gj1PF4A&heading=91&pitch=-6&fov=93) shows a tree canopy over parallel parking.
- [29 Arnon](https://www.google.com/maps/@?api=1&map_action=pano&pano=-E2GD1kgZ07SVm04NJye1w&heading=75&pitch=-6&fov=93) shows low walls, green pedestrian guards and taller apartments. [The southern spur](https://www.google.com/maps/@?api=1&map_action=pano&pano=1DHoFF016GO5djh88BN-BQ&heading=180&pitch=-6&fov=93) shows a narrower approach and a stone planter edge. The spur panorama dates to February 2015. The other views date to August 2022.

### HaRoe, Even Sapir and Alumim

The new Jump destinations are **HaRoe**, **Even Sapir** and **Alumim**. Follow Rotenberg west to HaRoe, turn south to Moshe Dayan and return through Even Sapir to HaKongress or the Brodezky park steps. The railed pedestrian passage off HaRoe leads west to Alumim and the upper part of Lev Hazahav.

OpenStreetMap contributors supplied the building outlines and the alignments of [HaRoe](https://www.openstreetmap.org/way/155506407), [its Dayan junction](https://www.openstreetmap.org/way/503136359), [Moshe Dayan](https://www.openstreetmap.org/way/157512669), [Rotenberg](https://www.openstreetmap.org/way/157512671), [northern](https://www.openstreetmap.org/way/157512665) and [southern Even Sapir](https://www.openstreetmap.org/way/220314357), [the pedestrian passage](https://www.openstreetmap.org/way/157547138), [east](https://www.openstreetmap.org/way/157559817) and [west Alumim](https://www.openstreetmap.org/way/157593762) and [Lev Hazahav](https://www.openstreetmap.org/way/61046061). The outer streets end at the edge of the modeled blocks.

Google Street View metadata located [27 Pinhas Rutenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=q3EM2P9mWFK0sgJ9ePbGaQ&heading=278), [279 HaRoe](https://www.google.com/maps/@?api=1&map_action=pano&pano=YlWAK2gl50_Mt9qG-3JOYA&heading=270), [1 Alumim](https://www.google.com/maps/@?api=1&map_action=pano&pano=L0JiulucYLu6tfgaduKYbw&heading=93), [1 Even Sapir](https://www.google.com/maps/@?api=1&map_action=pano&pano=VT8ScBlUdKZ3jUgq2wLCXg&heading=16) and [4 Moshe Dayan](https://www.google.com/maps/@?api=1&map_action=pano&pano=KrWmxaG3hAdKRBJIwRd5qQ&heading=304). The new panorama images were unavailable. Local Street View notes for [29 Pinhas Rotenberg](https://www.google.com/maps/@?api=1&map_action=pano&pano=jODogNH6-S7jD15kfgs2tw&heading=277) and [7 Brodezky](https://www.google.com/maps/@?api=1&map_action=pano&pano=GUvCWCL4fZXaJEB_lCfozg&heading=187) informed the green railings, overhead lines, garden walls and painted bays. Furniture, planting, parking and missing building heights are estimates. No imagery is embedded.

### Gan HaEm and Harari

Free roam jumps are **Gan HaEm**, **HaEm play garden** and **Harari**. From HaEm, take the path beside the clinic into the garden. The fork circles the lawn. Both eastern gates lead to HaAliya HaShlishit, which bends south to Harari. The western path beside the apartments reaches the play area.

OpenStreetMap contributors mapped [Gan HaEm](https://www.openstreetmap.org/way/348774001), [the play area](https://www.openstreetmap.org/way/430430499), [the western path](https://www.openstreetmap.org/way/430430519), [the main path](https://www.openstreetmap.org/way/430430539), [the diagonal](https://www.openstreetmap.org/way/430430531), [the east link](https://www.openstreetmap.org/way/430430521), [HaAliya HaShlishit](https://www.openstreetmap.org/way/43888245) and [Harari](https://www.openstreetmap.org/way/43888244). The game adds 13 mapped building footprints. Building heights, roof types, play equipment and the short links into the playground are estimates.

August 2022 Google Street View comparisons informed the following details. No panorama imagery is embedded.

- [33 HaEm](https://www.google.com/maps/@?api=1&map_action=pano&pano=V7K-fqxnR8M-551Jh_iLww&heading=175&pitch=-6&fov=93) shows a brown garden sign, green bin, narrow railings and a shaded entrance.
- [5 HaAliya HaShlishit](https://www.google.com/maps/@?api=1&map_action=pano&pano=AT3e4oeM2ns_QVt4AQKgdQ&heading=245&pitch=-6&fov=93) shows loop-top green fencing, a blue-and-white curb and orange play equipment across the lawn.
- [9 HaAliya HaShlishit](https://www.google.com/maps/@?api=1&map_action=pano&pano=kA8rX3YvL5OZbFQDvsa2gg&heading=290&pitch=-6&fov=93) shows the southern opening in the fence, a branching paved walk and parking beside the park.
- [26 Harari](https://www.google.com/maps/@?api=1&map_action=pano&pano=IdxKMsIwUQWo4Izwk4BsRw&heading=285&pitch=-6&fov=93) shows a tall apartment block opposite clipped hedges and low tiled roofs, with two bins at the junction.

### Gardens and play areas

The [HaKongress park](https://www.openstreetmap.org/way/348394148) includes a [concrete football pitch](https://www.openstreetmap.org/way/348394147) with an original five-a-side layout. The game connects the [main path](https://www.openstreetmap.org/way/220314353) to Einstein and the [park beside Brodezky](https://www.openstreetmap.org/way/189511234). Goal frames, nets, light poles and path furnishings are approximate.

Common mynas walk on the lawns and take flight when startled. Their habitat and appearance draw on the [Yarkon River Authority](https://en.yarkon-river.org.il/ecology/animals/) and [Australian Museum](https://australian.museum/learn/animals/birds/common-myna/). Tufts and weeds around tree pits and garden borders take inspiration from [wild oat](https://flora.org.il/en/plants/aveste/) and [ribwort plantain](https://flora.org.il/en/plants/PLALAN/).

[Gan HaBiluim](https://easy.co.il/page/9336743) uses the [garden](https://www.openstreetmap.org/way/292684347) and [dog run](https://www.openstreetmap.org/way/1554352604) outlines. [Local renovation coverage](https://www.be106.net/238/85475) informed the synthetic turf, exercise equipment, flower beds, fitness area and paths. Two animated dogs use the agility yard.

The [Sderot Kdoshei Maalot path](https://www.openstreetmap.org/way/221453105) follows the mapped paving-stone walk through [the long garden](https://www.openstreetmap.org/way/487922320) to [the playground](https://www.openstreetmap.org/way/487922321). The equipment, gates, shade sails, planting, benches, checker pavilion and exact internal connections in both gardens are artistic interpretations.

The west and east garden names in Free roam describe their locations. The [west garden](https://www.openstreetmap.org/way/292684348) has [branching paths](https://www.openstreetmap.org/way/563419369) off HaBiluim. The [east garden](https://www.openstreetmap.org/way/83993250) connects to the [paved loop](https://www.openstreetmap.org/way/487014293) between Arnon and Neve Yehoshua. Tree species, flower beds, lighting and seating are artistic choices.

### Ramat Gan National Park

In **Free roam**, use **Jump to… → National Park** to arrive at the entrance plaza. Choose **Lake House** to start on the curved boardwalk. Other stops include the lakeside café, play pavilion, Bustan orchard and east lakeshore. The dog can jump onto the benches or follow the paths around the water. Choose **Lake swim** to start at the south bank.

The timber boardwalk darkens and reflects the sky when it rains. Lily pads bob near the banks and part around the dog.

Walk or jump into the water to start swimming. Steer normally, hold **Shift** to swim faster or press **J** or tap **Paddle** for a burst. Stop to tread water. Swim toward an open bank to climb out. Pause on the bank to shake off the water or keep running and leave wet paw prints as the coat dries. Swim 25 metres in one outing to earn **Water dog**. Timed courses and active missions keep their land routes.

Swim toward the buoys and press **B** to challenge **The Lake Leviathan**, or pick its portrait in **Boss hunts**. During the fight, hold **S** and paddle to resist the current. Use **X** or the dodge button to cross the expanding wave.

To get there on foot, head south from HaYarden along [Peretz Bernshtein](https://www.openstreetmap.org/way/221453124) or take Aluf David to Raziel. From Sayeret Haruv Square, follow [San Martin](https://www.openstreetmap.org/way/156143783) to Ahad HaAm, or turn east onto HaTsvi Avenue. There is also an eastern approach from Sderot Ben Zvi via Zalman Shazar. The new road and footway network spans about 6.1 km outside the park. Traffic, pedestrians and parked cars use the same collision and damage systems as the rest of the city.

The [park boundary](https://www.openstreetmap.org/way/45556106), [lake and islands](https://www.openstreetmap.org/relation/5738587), 131 paths and 251 nearby building footprints use OpenStreetMap data © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright). Street widths, the short Hofi connection, untagged building heights, parking bays, trees and seating are approximations. The game uses original geometry and procedural materials.

The [park’s directions](https://www.nprg.co.il/contact) and [visitor information](https://www.nprg.co.il/faq) informed the approaches and entrance. The pavilion and curved walkway draw on [Lake House photographs](https://www.globes.co.il/news/article.aspx?did=1001236943). Other references include the [orchard](https://www.nprg.co.il/attractions/waterfall), [Joy Garden](https://www.joygarden.co.il/), [playground](https://familyans.com/wp-content/uploads/2023/04/%D7%94%D7%A4%D7%90%D7%A8%D7%A7-%D7%94%D7%9C%D7%90%D7%95%D7%9E%D7%99-%D7%A8%D7%9E%D7%AA-%D7%92%D7%9F-5.jpg) and [Egyptian geese at the park](https://commons.wikimedia.org/wiki/File:Gees_in_National_Park,_Ramat_Gan.jpg).

### Cars and pedestrians

The original streets and National Park have 233 vehicles on fixed routes. Another 359 lanes carry traffic through the outer districts, side streets and the Safari drive. Vehicles beyond the camera continue on a timetable. Near the dog they brake for traffic, react to obstacles and take damage. Pedestrians walk alone or in pairs, carry shopping bags and react to the dog. The seated characters take turns looking at one another and gesturing, drawing on [research on gaze during conversation](https://pmc.ncbi.nlm.nih.gov/articles/PMC4550266/).

Seven helmeted commuter cyclists share six circuits. Two ride the promenade between HaYarden and the playground. The others ride near #94 and along the broad northern sidewalks. Four original outfit and bicycle combinations include moving spoke reflectors, cranks, linked knees and feet, plus steering and turn lean. Riders react to barking, steer around walkers where space allows and slow down at tight passes. They are ambient actors without hard collisions, so the dog can still run into them. These are gameplay routes, not real-world cycling directions.

Street cats rest near the shops and gardens. They turn toward the dog, then scatter along clear paths when startled.

Single-decker buses travel in both directions on HaYarden, Moshe Dayan and the National Park approaches. In the outer districts, watch for buses on Ben Gurion, Sderot Jerusalem, Weizmann and HaMaavak. The blue front, signs and handrails draw on [line 67 in Ramat Gan](https://www.ynetnews.com/tech-and-digital/article/hyuiffep11x) and [Gush Dan bus photographs](https://news.walla.co.il/item/3209529). Buses slow down beside selected shelters and pause for passengers. The destination displays and service patterns are fictional. The parked fleet uses fictional numbers based on [Israeli registration plates](https://www.olavsplates.com/israel.html), with rear window heater grids, occasional folding sunshades and [period inspection stickers](https://www.calcalist.co.il/local_news/car/article/byhprj5zn).

The vehicle mix draws on [Auto's Israeli registration rankings for 2020](https://www.auto.co.il/articles/car-news/local-news/134203/) and [Autoboom's 2022 market report](https://autoboom.co.il/en/magazine/israeli-car-market-results-of-2022). The game builds its own meshes for body panels, glazing, wheels, interiors and lamps. The four designs below approximate the proportions and details of cars common around the dates of the reference panoramas.

| Reference | Modeled details |
| --- | --- |
| [Toyota Corolla sedan](https://scene7.toyota.eu/is/content/toyotaeurope/corolla-oct-21pdf#page=32) | Long trunk, narrow headlights and broad lower intake |
| [Hyundai Ioniq Hybrid](https://www.hyundai.com/content/dam/hyundai/au/en/documents/IONIQ-eBrochure_Dec18.pdf#page=21) | Sloping roof, split hatch glass and triangular rear lenses |
| [Kia Picanto](https://press.kia.com/content/kiapress/it/it/home/Archivio/2017/picanto-si-rinnova.html) | Short wheelbase, upright tail, pinched grille and C-shaped lamps |
| [Kia Sportage](https://www.cartube.co.il/images/mifrat/kia/kia-sportage-mifrat-2022-07.pdf#page=6) | Short-wheelbase crossover, swept side windows and angled running lights |

The pedestrians are fictional. Their faces, hair, clothes and shoes are built from geometry and vertex colors. Joint weights allow clothing to move with the body, including the hem of a dress as the legs stride. Walkers on the side streets use clear sections of pavement selected after placing the parked cars, trees and benches.

### Materials

The street uses [CC0 scans from Poly Haven](https://polyhaven.com/license). [Asphalt 02](https://polyhaven.com/a/asphalt_02) by Rob Tuytel and [Herringbone Pavement](https://polyhaven.com/a/herringbone_pavement) by Charlotte Baglioni supply the road and sidewalk. Both use sRGB color, OpenGL normals and a packed linear texture with ambient occlusion in red and roughness in green. The blue metalness channel is unused. [Grey Plaster 02](https://polyhaven.com/a/grey_plaster_02) by Rob Tuytel supplies the plaster color and larger weathering patterns. [Leafy Grass](https://polyhaven.com/a/leafy_grass) by Charlotte Baglioni supplies the lawn color and OpenGL normals. These maps ship as WebP files in `assets`.

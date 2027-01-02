// Language copy lives here so the static HTML stays simple to edit.
const translations = {
  en: {
    "nav.skip": "Skip to films",
    "nav.menu": "Menu",
    "nav.label": "Primary navigation",
    "poster.buzz": "BUZZ – short film poster",
    "poster.andSpring": "... AND SPRING poster artwork",
    "poster.friday": "FRIDAY poster artwork",
    "poster.unfurnished": "UNFURNISHED poster artwork",
    "poster.strange": "STRANGE poster artwork",
    "poster.reviver": "REVIVER poster artwork",
    "poster.elevator": "ELEVATOR poster artwork",
    "poster.powerOff": "POWER OFF poster artwork",
    "poster.neverSleepAgain": "NEVER SLEEP AGAIN poster artwork",
    "nav.awards": "Awards",
    "nav.credentials": "Jury and partners",
    "hero.reel": "Video portfolio",
    "hero.credit": "Frame from",
    "works.series": "Web series",
    "works.shorts": "Short films",
    "film.blocked": "Your browser does not allow the film to play here. You can watch it on YouTube.",
    "film.play": "Watch the film",
    "elevator.nominee1Certificate": "Certificate",
    "film.close": "Close",
    "film.previous": "Previous",
    "film.next": "Next",
    "neverSleepAgain.eyebrow": "An episodic series by Raül Torres",
    "film.interview": "Interview",
    "film.youtube": "Open on YouTube",
    "film.series": "Watch the episodes",
    "film.certificate": "Certificate",
    "works.film": "Short film",
    "buzz.makingOf": "Making of BUZZ",
    "awards.title": "Festival recognition",
    "awards.all": "All",
    "awards.award": "Awards",
    "awards.honorable": "Honorable mentions",
    "awards.nominee": "Nominations",
    "awards.finalist": "Finalist",
    "awards.semifinalist": "Semi-finalist",
    "awards.selection": "Official selection",
    "awards.one.award": "Award",
    "awards.one.honorable": "Honorable mention",
    "awards.one.nominee": "Nomination",
    "awards.one.finalist": "Finalist",
    "awards.one.semifinalist": "Semi-finalist",
    "awards.one.selection": "Official selection",
    "awards.cardOne": "1 award",
    "awards.cardMany": "{n} awards",
    "awards.cardFestivals": "Recognized at festivals",
    "about.more": "Read more about my work",
    "credentials.title": "Jury and partners",
    "credentials.laaimpa": "International jury member, 2026",
    "credentials.dreamina": "Creative Partner Program (CPP)",
    "credentials.kling": "Elite Creators Program",
    "credentials.shoowai": "Founding Creator",
    "credentials.shaike": "Certified Creator",
    "oneTake.description1": "Each episode is a single shot, with no cuts. Its length depends on the AI video model: 45 seconds with HappyWan or 30 with Seedance 2.5.",
    "neverSleepAgain.description1": "A girl sleeps. Someone walks through her house with a phone in hand, recording everything. She finds out only when she watches the videos.",
    "neverSleepAgain.start": "Watch from episode 1",
    "neverSleepAgain.all": "All episodes",
    "oneTake.tech7": "Sound effects by ElevenLabs",
    "series.episodes": "Episodes",
    "series.makingOf": "Making of",
    "series.credits": "Credits",
    "series.back": "Back to",
    "oneTake.e1.number": "Episode 1",
    "series.watchOn": "Watch it on",
    "oneTake.fact11": "Shot",
    "oneTake.e1.fact1": "45 seconds",
    "oneTake.fact12": "With credits",
    "oneTake.e1.fact2": "54.5 seconds",
    "oneTake.fact13": "Dialogue",
    "oneTake.e1.fact3": "None",
    "oneTake.fact14": "Year",
    "oneTake.e1.shot1": "Both of them in the red-lit airlock",
    "oneTake.e1.shot2": "The hatch opens behind them",
    "oneTake.e1.shot3": "Her in space as the ship drifts away",
    "oneTake.e1.shot4": "Her helmet, from the front",
    "oneTake.e1.shot5": "Her helmet, in profile",
    "oneTake.e1.shot6": "They find each other again",
    "oneTake.e1.making1": "Raül Torres shot inside the scene with his phone. He used OnSetMobile, a Blender tool he made himself. The camera moved along a rail and he tilted it and adjusted its turns, in one 45-second take.",
    "oneTake.e1.making2": "The blockout comes from that take. The sound of the mix comes from the video HappyWan generated.",
    "oneTake.e1.part1": "Story",
    "oneTake.e1.part2": "Scene",
    "oneTake.e1.part3": "Camera",
    "oneTake.e1.part4": "Look",
    "oneTake.e1.part5": "Image",
    "oneTake.e1.part6": "Colour and light",
    "oneTake.e1.part7": "Sound",
    "oneTake.e1.part8": "The shot",
    "oneTake.e1.credit1": "Director",
    "oneTake.e1.credit4": "Raül Torres, with OnSetMobile",
    "oneTake.e1.credit5": "Video and images generated with AI",
    "oneTake.e1.credit6": "HappyWan, Seedream and GPT Image",
    "oneTake.e1.credit7": "Tools",
    "oneTake.e1.credit8": "Blender and DaVinci Resolve",
    "series.watchEpisode": "Watch the episode",
    "oneTake.e1.synopsis": "Two astronauts, a couple, lose their ship and are left alone in space, joined by a cable. When the light in her helmet turns red, they have to decide what to do with the time they have left.",
    "oneTake.e1.path": "The camera’s path",
    "oneTake.e1.pathText": "It starts squeezed between the two of them inside the airlock, follows them out into space, circles her helmet and finds them together again. These six moments belong to the first 30 seconds of the shot.",
    "oneTake.e1.final": "Final image: the two astronauts in the red-lit airlock",
    "oneTake.e1.blockout": "Blender blockout: the same figures, in green and orange",
    "oneTake.e1.compare": "Compare the blockout with the final image of “15 Seconds”",
    "oneTake.label01": "Blockout",
    "oneTake.label11": "Final image",
    "oneTake.e1.compareNote": "Both are second 2.5 of the shot. Drag to compare them.",
    "oneTake.e1.watchMaking": "Watch the making of “15 Seconds”",
    "oneTake.e1.makingVideo": "How “15 Seconds” was made, from the story to the sound mix. It lasts 2 minutes and 42 seconds, and it doesn’t show the end of the episode.",
    "oneTake.e2.number": "Episode 2",
    "oneTake.fact22": "With slow motion and credits",
    "oneTake.e2.fact2": "65.4 seconds",
    "oneTake.e2.shot1": "The rooftops of Girona and the Cathedral, from the air",
    "oneTake.e2.shot2": "The motorbike from behind, with the girl holding on",
    "oneTake.e2.shot3": "The motorbike leans into a turn in the square, with the police behind",
    "oneTake.e2.shot4": "The motorbike flees along the wall, with the police behind",
    "oneTake.e2.shot5": "The motorbike reaches the top of the Cathedral steps",
    "oneTake.e2.shot6": "The motorbike crosses the lower square towards an arch",
    "oneTake.e2.making1": "The episode is set in Girona, but none of it was filmed there. Raül Torres chose the Cathedral steps and asked for them to be as close to the real ones as possible. Claude built the neighbourhood in Blender at full scale. The streets and the outlines of 282 buildings come from OpenStreetMap, and the heights come from an aerial laser scan by the Institut Cartogràfic i Geològic de Catalunya.",
    "oneTake.e2.making2": "This time OnSetMobile wasn’t used, because of how difficult the scene is. Claude, an AI, made the camera’s path in Blender, following Raül Torres’s directions and under his supervision.",
    "oneTake.e2.making3": "Some of the sound comes from the HappyWan video. Other sounds were made with ElevenLabs, an AI, or created with code.",
    "oneTake.e2.part1": "The place",
    "oneTake.e2.part2": "Map and laser scan",
    "oneTake.e2.part3": "The city",
    "oneTake.e2.part4": "The steps",
    "oneTake.e2.part6": "The video",
    "oneTake.e2.part7": "Light and colour",
    "oneTake.e2.credit3": "Camera path",
    "oneTake.e2.credit4": "Claude, directed and supervised by Raül Torres",
    "oneTake.e2.credit6": "HappyWan and GPT Image",
    "oneTake.e2.credit7": "Sound effects generated with AI",
    "oneTake.e2.credit11": "Location data",
    "oneTake.e2.credit12": "Map: © OpenStreetMap contributors, ODbL",
    "oneTake.e2.credit13": "Laser scan and aerial photo: © Institut Cartogràfic i Geològic de Catalunya, CC BY 4.0",
    "oneTake.e2.synopsis": "Early on a winter morning, someone flees from the police on a motorbike through the old town of Girona, with a girl holding on behind. The chase crosses the squares and goes down the Cathedral steps.",
    "oneTake.e2.pathText": "It starts above the rooftops, drops to street level and follows the motorbike from behind. In the square it gets ahead, goes down the steps in front of it and, at the bottom, falls back behind it again. These six moments belong to the first 22 seconds of the shot.",
    "oneTake.e2.final": "Final image: the motorbike leans over in the wet square, with a police motorbike behind",
    "oneTake.e2.blockout": "Blender blockout: the same motorbikes and the same square, as simple shapes",
    "oneTake.e2.compare": "Compare the blockout with the final image of “Hold On”",
    "oneTake.e2.compareNote": "Both are second 11.2 of the shot. Drag to compare them.",
    "oneTake.e2.watchMaking": "Watch the making of “Hold On”",
    "oneTake.e2.makingVideo": "How Girona was recreated for “Hold On”, from the map to the sound mix. It lasts 3 minutes and 30 seconds, and it doesn’t show the end of the episode.",
    "oneTake.e3.number": "Episode 3",
    "oneTake.e3.fact1": "30 seconds",
    "oneTake.e3.fact2": "40.7 seconds",
    "oneTake.e3.shot1": "The soldier walks through the trench, seen from behind",
    "oneTake.e3.shot2": "A comrade shaves by the entrance to a dugout",
    "oneTake.e3.shot3": "The soldier looks back",
    "oneTake.e3.shot4": "The soldier turns his head as he reaches the corner",
    "oneTake.e3.shot5": "In the fog, another comrade fires over the sandbags",
    "oneTake.e3.shot6": "The comrade turns and looks at the soldier",
    "oneTake.e3.making1": "Claude, an AI, built the trench in Blender. It was inspired by real trenches, without copying any of them. Each person is a block of one colour, because Raül Torres asked for it that way.",
    "oneTake.e3.making2": "Seedance 2.5 received the blockout and a text, with no images, and generated the 30 seconds in one go. Some of the sound comes from that video, and the effects were made with ElevenLabs, an AI.",
    "oneTake.e3.making3": "This time the camera is a hybrid process. Claude planned the path and Raül Torres approved it. Then he operated the camera with his phone inside that scene, using OnSetMobile, up to second 20. The closing path is Claude’s, following his directions and under his supervision.",
    "oneTake.e3.part1": "The idea",
    "oneTake.e3.part2": "The trench",
    "oneTake.e3.part3": "The rail",
    "oneTake.e3.part4": "The phone",
    "oneTake.e3.part5": "The two cameras",
    "oneTake.e3.part7": "Colour",
    "oneTake.e3.part8": "Sound",
    "oneTake.e3.credit5": "Closing camera path",
    "oneTake.e3.credit7": "Video generated with AI",
    "oneTake.e3.synopsis": "In a war, a soldier makes his way through a trench, looking for one of his own comrades.",
    "oneTake.e3.pathText": "It follows the soldier from behind, close to his back, and passes a comrade who is shaving. At the corner of the trench it turns with him, and another comrade appears in the fog, firing over the sandbags. These six moments belong to the first 7 seconds of the shot.",
    "oneTake.e3.final": "Final image: the soldier from behind and his comrade, firing in the fog",
    "oneTake.e3.blockout": "Blender blockout: a blue block and a yellow one in the same trench",
    "oneTake.e3.compare": "Compare the blockout with the final image of “The Other Half”",
    "oneTake.e3.compareNote": "Both are second 5.2 of the shot. Drag to compare them.",
    "oneTake.e3.watchMaking": "Watch the making of “The Other Half”",
    "oneTake.e3.makingVideo": "How “The Other Half” was made, from the 3D trench to the sound. It lasts 1 minute and 52 seconds, and it doesn’t show the end of the episode.",
    "oneTake.e4.number": "Episode 4",
    "oneTake.e4.fact2": "55 seconds",
    "oneTake.e4.shot1": "The red-haired young woman laughs as the train climbs by the sea",
    "oneTake.e4.shot2": "The young woman in the denim jacket turns to her companion",
    "oneTake.e4.shot3": "The two of them, hand in hand, before the drop",
    "oneTake.e4.shot4": "They both scream as the drop begins",
    "oneTake.e4.shot5": "The train turns over, with the purple track behind",
    "oneTake.e4.shot6": "The train upside down, with the braid and the trees hanging",
    "oneTake.e4.making1": "Claude, an AI, built the roller coaster in Blender and worked out the drop with gravity and friction. In that scene the train never moves. What drops and turns over is the whole park.",
    "oneTake.e4.making2": "HappyWan received the blockout and a text, with no images, and generated the 45 seconds in one go. The passengers behind them are not in the blockout. HappyWan added them, because Raül Torres decided it that way.",
    "oneTake.e4.making3": "Claude moved the camera, following Raül Torres’s directions and under his supervision. He chose a lower framing, so that the hands could be seen.",
    "oneTake.e4.making4": "Some of the sound comes from the HappyWan video, and the effects were made with ElevenLabs, an AI.",
    "oneTake.e4.part2": "The track",
    "oneTake.e4.part3": "The train",
    "oneTake.e4.part4": "The camera",
    "oneTake.e4.part5": "Upside down",
    "oneTake.e4.part8": "The drop",
    "oneTake.e4.synopsis": "Two young women ride a roller coaster together. Then the train stops upside down.",
    "oneTake.e4.pathText": "It is fixed to the train, in front of them both. That is why they always look upright on screen, even when the train is upside down and the sea is above them. These six moments belong to the first 14 seconds of the shot.",
    "oneTake.e4.final": "Final image: the two young women laugh on the train, stopped upside down, with the sea above",
    "oneTake.e4.blockout": "Blender blockout: a blue figure and a yellow one on the same train, with no passengers behind",
    "oneTake.e4.compare": "Compare the blockout with the final image of “New Year, New Us”",
    "oneTake.e4.compareNote": "Both are the same moment, with the train stopped upside down. Drag to compare them.",
    "oneTake.e4.watchMaking": "Watch the making of “New Year, New Us”",
    "oneTake.e4.makingVideo": "How “New Year, New Us” was made, from the roller coaster in Blender to the sound. It lasts 1 minute and 45 seconds, and it doesn’t show the end of the episode.",
    "oneTake.thanks": "Special thanks to Dreamina AI and its Partner Program for making it possible to explore and create this kind of AI-driven short film.",
    "oneTake.rights": "All rights reserved",
    "buzzMaking.d1.h": "Far",
    "buzzMaking.d1.p": "Out of sight, high up. Barely there, never gone.",
    "buzzMaking.d2.h": "Mid",
    "buzzMaking.d2.p": "Close, but off-screen: behind a wall, behind her back.",
    "buzzMaking.d3.h": "Near",
    "buzzMaking.d3.p": "In the shot. Loud, with the echo of the factory.",
    "buzzMaking.d4.h": "On board",
    "buzzMaking.d4.p": "The drone's own point of view.",
    "buzzMaking.pp.1s": "8 scenes",
    "buzzMaking.pp.1": "Script",
    "buzzMaking.pp.3": "VR shoot",
    "buzzMaking.pp.4": "AI video",
    "buzzMaking.pp.6": "Edit & colour",
    "buzzMaking.st.0": "Layer 1 · Blender blockout",
    "buzzMaking.st.1": "Layer 2 · Seedance 2.5",
    "buzzMaking.st.2": "Layer 3 · Finished film",
    "buzzMaking.s2.p1": "The treatment splits the film into eight scenes, one per shooting file. Its most useful page is a plain table: how each scene ends. Where the two characters are, which hand holds what, where each object was left. AI video forgets everything between one clip and the next; that table is the memory.",
    "buzzMaking.s2.p2": "The script stayed alive during the shoot. When a blockout or a generated shot exposed a problem, the text changed first, and the change then travelled in a fixed order to the blockouts, the prompts, the sound plan and the edit. Only the director changes the script.",
    "buzzMaking.s2.h": "A script built for continuity",
    "buzzMaking.s3.p1": "The whole location exists in Blender: a brick factory with its chimney and silos, a fenced yard, a boulder, dunes. The cast is as simple as it can be. The mother is a blue cylinder, the boy a yellow one, the backpack a green box and the drone a red quadcopter. A dark visor shows where each figure is looking.",
    "buzzMaking.s3.p2": "Only what has a position is modelled. Gestures, dust and small props are left to the prompt. The figures are animated in real time at 24 fps, with believable speeds (nobody runs faster than 5 m/s), and each scene starts exactly where the previous one ends. Everything is measured before shooting: feet on the ground, continuity at the cuts, nothing passing through anything.",
    "buzzMaking.alt.set_exterior": "Blender view of the factory in the desert",
    "buzzMaking.s3.c1": "The set: factory, yard and desert.",
    "buzzMaking.alt.set_cast": "Blender line-up: blue cylinder, yellow cylinder, red drone, green box",
    "buzzMaking.s3.c2": "The cast: mother, son, drone, backpack.",
    "buzzMaking.alt.set_interior": "Blender view inside the factory",
    "buzzMaking.s3.c3": "Inside the factory, from the main door.",
    "buzzMaking.s3.h": "The blockout: a factory, two cylinders and a red drone",
    "buzzMaking.s4.p1": "The director puts on a Quest 3 headset and walks into the blockout with OnSetVR, a VR shooting add-on for Blender. The controller becomes a camera: he picks a lens, crouches, follows the run, waits for the characters to come to him. Each take is a blockout video of 4 to 30 seconds with real handheld camera movement.",
    "buzzMaking.s4.p3": "OnSetVR is a tool built by Raül Torres, the director himself, who kept refining it while the film was being shot. It puts you inside the Blender 3D set, fully immersed, to shoot handheld, with plenty of options to fine-tune each take. Every shot is truly yours, which strengthens both the authorship and the traceability of the project.",
    "buzzMaking.s4.p2": "Before every session there is a short guide: what happens on camera, at which second, and where to stand. The scene plays in real time, so a take is shot the way it would be on a set.",
    "buzzMaking.vrVideo": "Four views of the same moment: the room, the headset, the blockout and the final shot",
    "buzzMaking.s4.c": "The same instant four times: the room, what the headset shows, the recorded blockout take and the final shot.",
    "buzzMaking.s4.h": "Shooting inside the blockout",
    "buzzMaking.s5.p1": "Each blockout take goes to Seedance 2.5 as the motion reference. With it travel the reference sheets for the characters and places, and a prompt that translates the colours of the blockout (blue is the mother, yellow is the boy) and describes light, gestures and dust. The position of the sun is calculated from the actual take, so the shadows fall where they should.",
    "buzzMaking.s5.p2": "Drag the bar on each image. Left is what was shot in VR; right is the same frame of the generated clip.",
    "buzzMaking.alt.walk_b": "Final shot: mother and son walk hand in hand across the dunes",
    "buzzMaking.alt.block": "Blockout of the same frame",
    "buzzMaking.compare.block": "Compare blockout and final shot",
    "buzzMaking.t.final": "Final shot",
    "buzzMaking.s5.c1": "Scene 1. The walk across the desert.",
    "buzzMaking.alt.window_b": "Final shot: two figures cross a yard, seen through a round window",
    "buzzMaking.s5.c2": "Scene 2. The yard, from the round window.",
    "buzzMaking.alt.hide_b": "Final shot: the two run through the factory",
    "buzzMaking.s5.c3": "Scene 3. Crossing the factory floor.",
    "buzzMaking.alt.drone_b": "Final shot: a small drone flies under the factory roof",
    "buzzMaking.s5.c4": "Scene 3. The drone inside. In the blockout it is red only so it can be found; in the film it is matte grey.",
    "buzzMaking.s5.h3a": "One shot, layer by layer",
    "buzzMaking.s5.p3": "A shot starts as two cylinders in a grey yard. The framing, the lamp post, the wall at the back and the place of each figure are already there. The people, the concrete, the sand and the long shadows arrive in the second layer. The third is the frame as it appears in the finished film: graded, and with its film grain.",
    "buzzMaking.alt.yard_a": "Blockout: a blue and a yellow cylinder cross the grey yard",
    "buzzMaking.alt.yard_b": "Generated shot: a mother and her son run across the yard",
    "buzzMaking.alt.yard_c": "The same shot in the finished film, graded and with film grain",
    "buzzMaking.l.2": "Seedance 2.5",
    "buzzMaking.l.3": "Final grade + grain",
    "buzzMaking.s5.h3b": "What went wrong, and what it taught",
    "buzzMaking.k1.h": "No generated first frame",
    "buzzMaking.k1.p": "Generating a still to start each clip kept breaking continuity: another framing, another light. The fix was to stop, and use frames of the film already edited as the reference for every new clip.",
    "buzzMaking.k2.h": "Cost first, two tries as a rule",
    "buzzMaking.k2.p": "Every generation shows its cost and waits for the director's yes. The rule is two attempts per shot; when a shot needed one more, the prompt or the references changed first.",
    "buzzMaking.k3.h": "Fix only what fails",
    "buzzMaking.k3.p": "When one stretch of a long clip is wrong, only that stretch is regenerated. If the problem is pace, a free speed test in the edit comes before any new generation.",
    "buzzMaking.k4.h": "An outside eye",
    "buzzMaking.k4.p": "When the cut seemed finished, a viewer who did not know the story said parts of it were not understood. The edit was reopened: a few scenes were rewritten, most of the footage was reused, and only the missing moments were generated.",
    "buzzMaking.s5.h": "From blockout to final shot",
    "buzzMaking.s6.p1": "There is only one whispered line, so the soundtrack carries the fear. The drone is heard even when it is not in the shot. It is one buzz, made with ElevenLabs, tuned to the same note and placed at four distances depending on where the drone is in the story.",
    "buzzMaking.s6.p2": "Around it: one ambience for the inside of the factory and another for the open desert, footsteps matched to the picture and to the surface underfoot, and breathing. And silences, placed where they weigh the most.",
    "buzzMaking.s6.h": "Sound: the drone is always there",
    "buzzMaking.s7.p1": "The film was edited in DaVinci Resolve while it was still being shot. The director's timeline became the context for every new clip: before a prompt was written, the frames on either side of the gap were pulled from the edit, and the new shot had to match their light and place.",
    "buzzMaking.s7.p2": "The grade takes <em>Dune</em> as its reference: slightly lifted blacks, soft contrast and low saturation that still respects ochre and skin. It was always done on a duplicate timeline, keeping each earlier version, so the director's cut was never at risk. On top of it went a final film look: deeper blacks, a little halation and glow in the highlights, and a soft vignette.",
    "buzzMaking.alt.hide_c": "The shot in the finished film, with light falling through the windows",
    "buzzMaking.alt.gen": "The same shot as generated, before the grade",
    "buzzMaking.compare.gen": "Compare the generated shot and the finished film",
    "buzzMaking.t.gen": "As generated",
    "buzzMaking.t.look": "Finished film",
    "buzzMaking.s7.c1": "The same frame as it was generated and as it appears in the finished film, with the grade and the film grain, both done in DaVinci Resolve.",
    "buzzMaking.s7.h3": "The drone's eye",
    "buzzMaking.s7.p3": "The drone's point of view is built in layers too. A camera attached to the drone in Blender gives the flight path; Seedance turns it into an aerial shot; the edit adds an action-camera treatment (fisheye, colour fringing, shake, sensor noise) and a cold interface on top.",
    "buzzMaking.s7.p4": "The clips were generated at 720p. The grade and the film grain were done in DaVinci Resolve, and the finished film was then upscaled to 1080p.",
    "buzzMaking.alt.pov_a": "Blockout seen from the drone: two tiny figures on flat sand",
    "buzzMaking.alt.pov_b": "Generated aerial shot: two tiny figures run across the dunes",
    "buzzMaking.alt.pov_c": "The same shot with a camera treatment and an interface on top",
    "buzzMaking.l.4": "Camera look + interface",
    "buzzMaking.s7.c2": "The interface on this page is a redrawn illustration; the one in the film carries the story's own text.",
    "buzzMaking.s7.h": "Edit, colour and finishing",
    "buzzMaking.s8.p1": "One person directed, but the work was split like a small crew. Twelve conversations with Claude, each one responsible for a single department and coordinated by an “assistant director” session: script, blockouts, VR, image, video, sound, music, editing, production accounts, social media and method.",
    "buzzMaking.s8.p2": "What kept it safe was a handful of short rules:",
    "buzzMaking.r1.h": "Each to its own",
    "buzzMaking.r1.p": "A session only touches its own files. Anything in another department is requested, not edited.",
    "buzzMaking.r2.h": "Copy before touching",
    "buzzMaking.r2.p": "A dated backup before every change, and a note on how to undo it.",
    "buzzMaking.r3.h": "One shared log",
    "buzzMaking.r3.p": "Every session adds its entry at the end of a common record. Nobody rewrites what is already there.",
    "buzzMaking.r4.h": "No spend without a yes",
    "buzzMaking.r4.p": "The cost comes first, and the yes is the director's, given to the session that will generate.",
    "buzzMaking.r5.h": "Say when things disagree",
    "buzzMaking.r5.p": "If documents, files and prompts do not match, the session reports it and does not choose on its own.",
    "buzzMaking.r6.h": "The director decides",
    "buzzMaking.r6.p": "Technical work is delegated. Creative decisions and the script are not.",
    "buzzMaking.s8.h": "A crew of AI sessions",
    "buzzMaking.s9.h": "What we learned",
    "buzzMaking.q1.h": "The blockout rules.",
    "buzzMaking.q1.p": "Whatever is not in the blockout, the AI will invent. Position, timing and camera are decided before generating.",
    "buzzMaking.q2.h": "The film is its own best reference.",
    "buzzMaking.q2.p": "Frames from the approved edit keep light, costume and objects consistent better than any new image.",
    "buzzMaking.q3.h": "Know the cost before you press the button.",
    "buzzMaking.q3.p": "Trim the reference video to the exact stretch, and stop at two attempts.",
    "buzzMaking.q4.h": "Repair in the cheapest place.",
    "buzzMaking.q4.p": "Pace is fixed in the edit and a slightly wrong light in the grade. Regenerate only what cannot be repaired.",
    "buzzMaking.q5.h": "Save after every take.",
    "buzzMaking.q5.p": "Several VR takes survived only in autosave files. A take that is not saved does not exist.",
    "buzzMaking.q6.h": "One current document for each thing.",
    "buzzMaking.q6.p": "What is retired is set aside, never deleted, and everyone works from the same shot list.",
    "buzzMaking.s9.h3n": "The shoot in numbers",
    "buzzMaking.f1": "days of production",
    "buzzMaking.f2": "scenes, one Blender file each",
    "buzzMaking.f5": "handheld takes shot in VR, all scenes",
    "buzzMaking.f6": "clips generated with AI",
    "buzzMaking.f7": "shots in the final cut",
    "buzzMaking.f8": "running time",
    "buzzMaking.f3": "AI sessions, one director",
    "buzzMaking.f4": "whispered line of dialogue",
    "buzzMaking.play": "Watch the making of",
    "buzzMaking.hero.lead": "A mother and her eight-year-old son cross the desert and take shelter in an abandoned factory. This is how the film was made: a 3D blockout, a handheld camera in virtual reality, and AI that develops what was shot.",
    "buzzMaking.s1.p1": "<em>Buzz</em> is a war-horror short of about three and a half minutes. A mother and her eight-year-old son cross the desert on foot and take shelter in an abandoned factory. There is only one whispered line: the sound carries the fear, and the tensest moments are the silent ones.",
    "buzzMaking.s1.p2": "It was made in fifteen days, from 8 to 22 November 2026, by one director working with a virtual production chain and a team of AI assistants. This page explains the process and leaves the story alone, so you can watch the film without knowing how it ends.",
    "buzzMaking.s1.pull": "The AI does not stage the film. Where each character stands, how long a shot lasts and how the camera moves are decided by hand. The AI develops that footage, the way a lab develops a negative.",
    "buzzMaking.s9.h3": "Tools",
    "buzzMaking.tl.1": "Virtual production",
    "buzzMaking.tl.3": "AI image",
    "buzzMaking.tl.5": "Generation platform",
    "buzzMaking.tl.6": "Edit, colour & grain",
    "buzzMaking.tl.8": "Production assistant",
    "buzzMaking.vote.p": "<b>BUZZ — Behind the Scenes: Shooting an AI Film in VR</b> is officially entered in Season 2 of the Chroma Awards AI Film &amp; Media Competition. Vote today to help it win an award from a $450K+ prize pool.",
    "buzzMaking.vote": "Vote at the Chroma Awards",
    "neverSleepAgain.e1.number": "Episode 01",
    "neverSleepAgain.e1.text": "She wakes up, looks at her phone… and screams.",
    "neverSleepAgain.e1.date": "Sunday, Oct 25",
    "neverSleepAgain.e2.number": "Episode 02",
    "neverSleepAgain.e2.text": "She sleeps… but someone is walking through the house.",
    "neverSleepAgain.e2.date": "Monday, Oct 26",
    "neverSleepAgain.e3.number": "Episode 03",
    "neverSleepAgain.e3.text": "She sleeps… and the camera moves closer to the bed.",
    "neverSleepAgain.e3.date": "Tuesday, Oct 27",
    "neverSleepAgain.e4.number": "Episode 04",
    "neverSleepAgain.e4.text": "She sleeps… but you can hear a breath that is not hers.",
    "neverSleepAgain.e4.date": "Wednesday, Oct 28",
    "neverSleepAgain.e5.number": "Episode 05",
    "neverSleepAgain.e5.text": "She sleeps… and the mirror above her bed sees everything.",
    "neverSleepAgain.e5.date": "Thursday, Oct 29",
    "neverSleepAgain.e6.number": "Episode 06",
    "neverSleepAgain.e6.text": "She sleeps… but someone is already inside.",
    "neverSleepAgain.e6.date": "Friday, Oct 30",
    "neverSleepAgain.e7.number": "Episode 07 · Final episode",
    "neverSleepAgain.e7.text": "On Halloween night, we finally discover the truth. The grand finale. Don’t miss it!",
    "neverSleepAgain.e7.date": "Saturday, Oct 31 · Halloween Night",
    "neverSleepAgain.episodesTitle": "The episodes",
    "neverSleepAgain.episodesText": "A seven-episode series: six episodes of roughly 30 seconds and a 2:08 finale on Halloween night.",
    "neverSleepAgain.m1.b2": "The house",
    "neverSleepAgain.m1.b3": "Before there was a single shot, there was a house. Every room of the series was built in Blender with simple volumes and flat colors, no textures: a bedroom, a bathroom, an empty room, a hallway, a living-dining room, a kitchen and an entrance, furnished down to the chairs around the table and the bowl on the hallway console.",
    "neverSleepAgain.m1.b4": "That is why the house never changes. Every episode starts from a camera placed inside this same space, so the hallway in one episode is the same hallway in the next.",
    "neverSleepAgain.m1.b5cap0": "The whole house from above",
    "neverSleepAgain.m1.b5alt0": "Top-down plan of the house with the roof removed: bedroom, bathroom and empty room on top; hallway in the middle; living-dining room, kitchen and entrance below.",
    "neverSleepAgain.m1.b5cap1": "Walkthrough of the blockout · sped up 2×",
    "neverSleepAgain.m1.b5alt1": "Walkthrough of the Blender blockout of the house: bedroom, hallway, kitchen and living room in flat colors.",
    "neverSleepAgain.m1.b6": "Even the light is placed here: the cold blue of the street at the windows, streetlamp stripes through the blinds, the glow of a phone. They are only lamps in Blender, but they tell every later step where the night comes from.",
    "neverSleepAgain.m1.b7": "The night in the grade",
    "neverSleepAgain.m1.b8": "The blockout is not the final look, and neither is the generated video. The night is built last, in DaVinci Resolve Studio. This sweep goes through the four stages of a single shot: the Blender view, the reference render, the Seedance 2.5 generation and the graded result. In the final frame almost everything has gone to black. Only the ceiling light, the door frames and the warm window survive.",
    "neverSleepAgain.m1.b9cap0": "Blender → reference → Seedance 2.5 → DaVinci Resolve",
    "neverSleepAgain.m1.b9alt0": "One hallway shot in four stages: Blender view, grey reference render, Seedance video and a nearly black graded result.",
    "neverSleepAgain.m1.b10": "The look we were after: deep crushed blacks, cold blue-green walls, warm light only where there is a real source — the window, the reflections on the floor — and the soft, grainy finish of a phone recording at night.",
    "neverSleepAgain.m1.title": "The house in Blender and building the night in the grade",
    "neverSleepAgain.m2.b2": "Every shot of the series follows the same short path, from a camera in Blender to a clip on the timeline.",
    "neverSleepAgain.m2.stepText1": "A camera is placed inside the Blender house and the move is rehearsed: where it starts, where it ends and how fast it travels.",
    "neverSleepAgain.m2.step2": "Reference",
    "neverSleepAgain.m2.stepText2": "The move is rendered as a short grey reference clip. It carries the layout of the space, the framing and the camera move. It carries no look.",
    "neverSleepAgain.m2.step3": "Prompt",
    "neverSleepAgain.m2.stepText3": "Seedance 2.5, in Dreamina, receives the reference clip, the images of the scene and a written prompt in English. It asks for the shake of a hand-held phone and the real sounds of the room (recording beep, clicks, footsteps, creaks, cloth rustle). Never music.",
    "neverSleepAgain.m2.step4": "Review",
    "neverSleepAgain.m2.stepText4": "Every result is checked against the plan. When something breaks, the references are tightened and the shot is generated again.",
    "neverSleepAgain.m2.step5": "Edit and grade",
    "neverSleepAgain.m2.stepText5": "The shots that survive go to DaVinci Resolve Studio, where they are joined and graded (see the first part).",
    "neverSleepAgain.m2.title": "From reference to shot",
    "neverSleepAgain.m3.b2": "Every episode wants to look like what it is inside the story: a recording made on a phone. That feeling does not come from the generated image. It is built on top, in Fusion, the compositing page inside DaVinci Resolve Studio.",
    "neverSleepAgain.m3.step1": "One composition per clip",
    "neverSleepAgain.m3.stepText1": "Every shot goes into its own Fusion composition. The generated video comes in untouched and nothing is baked into it: everything that follows is a layer on top.",
    "neverSleepAgain.m3.step2": "The phone’s player",
    "neverSleepAgain.m3.stepText2": "The interface of a phone playing a video back is built from scratch: color backgrounds cut with rectangle and ellipse masks for the pause button, the progress bar and the playhead; text nodes for the file name (VID_0001, VID_0002, VID_0003…) and the times; and animated merges so the playhead moves with the video.",
    "neverSleepAgain.m3.step3": "The phone’s eye",
    "neverSleepAgain.m3.stepText3": "A chain of small adjustments gives the image the soft, over-processed finish of a phone camera at night: a night LUT, lifted shadows, light noise reduction, a touch of sharpening and a vignette.",
    "neverSleepAgain.m3.step4": "Fixes inside the shot",
    "neverSleepAgain.m3.stepText4": "Fusion also solves problems. Matching the color of one episode to the one before, lifting a face or, in Reflection, using masks on the head and body of the reflection and a day-for-night correction.",
    "neverSleepAgain.m3.b4": "Because every layer is an independent element, any detail of the phone can be adjusted without generating the shot again.",
    "neverSleepAgain.m3.title": "The phone in Fusion",
    "neverSleepAgain.tool1.role": "Set",
    "neverSleepAgain.tool1.text": "The whole house is rebuilt in 3D. Every shot starts from a camera placed inside that space, so the house is always the same house.",
    "neverSleepAgain.tool2.role": "Moving image",
    "neverSleepAgain.tool2.text": "Generates the videos from each scene's references. This is where the light, the camera moves and the shake of the phone come to life.",
    "neverSleepAgain.tool3.role": "Edit and color",
    "neverSleepAgain.tool3.text": "Joins the shots and builds the night: a dark grade, deep crushed blacks and the cold, grainy look of a nighttime recording.",
    "neverSleepAgain.tool4.role": "Creative support",
    "neverSleepAgain.tool4.text": "Connected to Blender and Dreamina, it helps prepare the references and write the instructions for each shot.",
    "neverSleepAgain.toolsText": "The series is made with artificial intelligence and 3D, under human direction that decides every shot. This is what sits behind it.",
    "neverSleepAgain.noteText": "This series was inspired by 90s horror cinema, by films like A Nightmare on Elm Street and Scream, by the great Wes Craven. This is my homage.",
    "neverSleepAgain.noteTitle": "Director’s note",
    "neverSleepAgain.made": "Web series created by Raül Torres with artificial intelligence tools under human direction.",
    "neverSleepAgain.thanks": "Special thanks to Dreamina AI and its Partner Program for making it possible to explore and create this kind of AI-driven series.",
    "works.eyebrow": "WORKS",
    "buzz.title": "BUZZ",
    "buzz.description1": "A mother and her eight-year-old son cross the desert on foot and take shelter in an abandoned factory. A war-horror short with a single whispered line, shot entirely in virtual reality.",
    "buzz.watch": "WATCH VIDEO",
    "buzz.meta.type": "Virtual Production",
    "buzz.meta.duration": "3m 34s",
    "buzz.meta.genre": "War Horror",
    "buzz.meta.year": "2026",
    "buzz.techTitle": "Technologies used",
    "buzz.tech1": "Virtual Production by Blender, Meta Quest 3 & OnSetVR",
    "buzz.tech2": "AI Video Generation Model by Seedance 2.5",
    "buzz.tech3": "Character & Environment Design by GPT 2.6, Seedream 5.5, Nano Banana 2.1 & Ideogram 4.5",
    "buzz.tech4": "AI Generation Platform: Magnific",
    "buzz.tech5": "Sound by ElevenLabs",
    "buzz.tech6": "Editing & Color by DaVinci Resolve",
    "buzz.tech7": "AI Production Assistant: Claude by Anthropic",
    "buzz.creditsTitle": "Credits",
    "buzz.credit1": "A film by Raül Torres",
    "oneTake.title": "ONE TAKE",
    "oneTake.meta.type": "Narrative",
    "oneTake.meta.duration": "30 to 45s per episode",
    "oneTake.meta.genre": "Anthology / Drama",
    "oneTake.meta.year": "2026–2027",
    "oneTake.webseriesLink": "WEB SERIES LINK",
    "oneTake.techTitle": "Technologies used",
    "oneTake.tech1": "Assisted by Claude",
    "oneTake.tech2": "Character & Environment Design by Seedream 5.5 and GPT Image",
    "oneTake.tech3": "3D Blockout & Previsualization by Blender",
    "oneTake.tech4": "Camera operated with OnSetMobile, a tool created by Raül Torres",
    "oneTake.tech5": "AI Video Generation Models by HappyWan and Seedance 2.5",
    "oneTake.tech6": "Editing, Color and Sound Mix by DaVinci Resolve Studio",
    "neverSleepAgain.title": "NEVER SLEEP AGAIN",
    "neverSleepAgain.meta.type": "Narrative",
    "neverSleepAgain.meta.duration": "30s per episode",
    "neverSleepAgain.meta.genre": "Horror / Psychological Thriller",
    "neverSleepAgain.meta.year": "2026",
    "neverSleepAgain.webseriesLink": "WEB SERIES LINK",
    "neverSleepAgain.techTitle": "Technologies used",
    "neverSleepAgain.tech1": "Assisted by Claude Opus 5.5",
    "neverSleepAgain.tech2": "Character & Environment Design by Midjourney 8.2",
    "neverSleepAgain.tech3": "Character & Environment Consistency by GPT Image 2.5",
    "neverSleepAgain.tech4": "3D Blockouts & Previsualization by Blender",
    "neverSleepAgain.tech5": "AI Video Generation Model by Seedance 2.5",
    "neverSleepAgain.tech6": "Music and Sound by ElevenLabs",
    "neverSleepAgain.tech7": "Editing by DaVinci Resolve Studio",
    "meta.title": "Film details",
    "meta.filmType": "Film type",
    "meta.duration": "Duration",
    "meta.genre": "Genre",
    "meta.subGenre": "Sub-Genre",
    "meta.year": "Year",
    "andSpring.meta.type": "Narrative",
    "andSpring.meta.duration": "8m 8s",
    "andSpring.meta.genre": "Dance Drama / Experimental",
    "andSpring.meta.year": "2026",
    "friday.meta.type": "Animation",
    "friday.meta.duration": "2m 12s",
    "friday.meta.genre": "Nostalgic Drama",
    "friday.meta.year": "2026",
    "unfurnished.meta.type": "Narrative",
    "unfurnished.meta.duration": "1m 30s",
    "unfurnished.meta.genre": "Romantic Drama",
    "unfurnished.meta.year": "2026",
    "strange.meta.type": "Narrative",
    "strange.meta.duration": "1m 30s",
    "strange.meta.genre": "Thriller",
    "strange.meta.subGenre": "Suspense",
    "strange.meta.year": "2026",
    "reviver.meta.type": "Narrative",
    "reviver.meta.duration": "1m",
    "reviver.meta.genre": "Drama",
    "reviver.meta.subGenre": "Existential Drama",
    "reviver.meta.year": "2026",
    "elevator.meta.type": "Narrative",
    "elevator.meta.duration": "4m",
    "elevator.meta.genre": "Horror",
    "elevator.meta.subGenre": "Psychological Horror",
    "elevator.meta.year": "2026",
    "project.meta.type": "Narrative",
    "project.meta.duration": "2m",
    "project.meta.genre": "Drama",
    "project.meta.subGenre": "Social Impact",
    "project.meta.year": "2026",
    "nav.home": "Home",
    "nav.about": "About",
    "nav.jury": "Jury Member",
    "nav.works": "Films",
    "nav.partnerships": "Creative Partnerships",
    "nav.platform": "Platform",
    "nav.contact": "Contact",
    "hero.eyebrow": "Raül Torres",
    "hero.title": "Creative Portfolio",
    "hero.subtitle": "AI filmmaker, AI educator and film festival jury member",
    "hero.cta": "Watch the films",
    "about.eyebrow": "About",
    "about.title": "An Idea. A Story. A New Language.",
    "about.p1": "I am a filmmaker exploring the intersection of <strong>cinema, artificial intelligence, and human creativity</strong>.",
    "about.p2": "My relationship with filmmaking began more than two decades ago, creating <strong>independent, low-budget productions</strong> driven by a conviction that remains at the heart of my work today: <strong>ideas, emotion, and storytelling should always come before technology.</strong>",
    "about.p3": "After years of working with traditional filmmaking and audiovisual creation, generative artificial intelligence has opened a new chapter in that journey. It has given me new creative and production tools to bring to the screen stories, worlds, and images that once could exist only in my imagination.",
    "about.p4": "My work is particularly focused on <strong>visual storytelling, atmosphere, and emotion</strong>. Through my films, I explore themes such as human behavior, loneliness, identity, social disconnection, memory, love, loss, transformation, and the contradictions of contemporary society.",
    "about.p5": "Projects such as <strong>“… and spring”</strong>, one of my most personal and intimate films, reflect this approach by combining visual storytelling, dance, music, symbolism, and emotion to explore human relationships and the process of accepting change and loss.",
    "about.p6": "I am interested in AI not as the source of creativity, but as a tool that can expand the possibilities of filmmaking while remaining in service of a distinctly human vision.",
    "about.p7": "My short films have been <strong>selected, nominated, and awarded at international film festivals and AI film festivals</strong>, receiving Best AI Film awards, official selections, nominations, and finalist recognition in international competitions.",
    "about.p8": "Beyond my work as a filmmaker, I am actively involved in the emerging AI filmmaking community as a <strong>Film Festival Jury Member, Dreamina Creative Partner, Kling AI Elite Creator, Shaike Certified Creator, and Founding Creator at Shoowai</strong>.",
    "about.p9": "Alongside my filmmaking practice, I bring more than <strong>20 years of experience in education and teacher training</strong>. This dual perspective allows me not only to create with emerging technologies, but also to research, teach, and critically reflect on how they are transforming creativity, audiovisual language, and the filmmaking process itself.",
    "about.p10": "For me, <strong>AI filmmaking is not about pressing a button and generating content.</strong>",
    "about.p11": "It is about imagining and writing.<br>Directing and making choices.<br>Experimenting and discovering.<br>Editing, sound, rhythm, and silence.<br>Failing, iterating, and starting again.",
    "about.p12": "And, above all, <strong>having something to say.</strong>",
    "about.quote": "\"GenAI tools expire quickly, but storytelling lasts forever\"",
    "about.noteLabel": "Creative Focus",
    "about.note": "Visual storytelling<br>Human emotion<br>AI-assisted filmmaking",
    "andSpring.title": "... AND SPRING",
    "andSpring.description1": "Through the body, dance, and the changing seasons, a woman journeys through an emotional landscape in constant transformation. Each season leaves a mark, each movement, a memory. And after winter, spring always returns.",
    "andSpring.watch": "WATCH VIDEO",
    "andSpring.techTitle": "Technologies used",
    "andSpring.tech1": "Assisted by ChatGPT 5.6 Sol",
    "andSpring.tech2": "Character & Environment Design by Midjourney 8.2",
    "andSpring.tech3": "Character & Environment Consistency by GPT Image 2.5",
    "andSpring.tech4": "AI Video Generation Model by Seedance 2.5",
    "andSpring.tech5": "Music by Suno",
    "andSpring.tech6": "Editing by DaVinci Resolve Studio",
    "andSpring.awardsTitle": "AWARDS",
    "andSpring.award1": "Clown International Film Festival 2026 - Paris",
    "andSpring.award2": "Los Angeles Film and Documentary Awards 2026 - USA",
    "andSpring.award3": "Hollywood Stage Script Film Competition 2026 - USA",
    "andSpring.award4": "Humro Cinema Film Fest 2026 - Nepal",
    "andSpring.honorableMentionTitle": "HONORABLE MENTION",
    "andSpring.honorableMention1": "Athens International Monthly Art Film Festival 2026 - Greece",
    "andSpring.honorableMention2": "Los Angeles Short Film Awards 2026 - USA",
    "andSpring.honorableMention3": "Tokyo Film and Screenplay Awards 2026 - Japan",
    "andSpring.nomineeTitle": "NOMINEE",
    "andSpring.nominee1": "LAAIMPA 2026 - Los Angeles",
    "andSpring.nominee2": "The North Film Festival Madrid 2027 - Spain",
    "andSpring.certificate": "Certificate",
    "andSpring.finalistTitle": "FINALIST",
    "andSpring.finalist1": "Elegant International Film Festival 2026 - India",
    "andSpring.finalist2": "Zeal International Film Festival 2026 - Paris",
    "andSpring.finalist3": "Spring Time International Film Festival 2026 - India",
    "project.title": "POWER OFF",
    "project.description1": "On one side, a mother and daughter survive war. On the other, they live in peace, unaware. Same moments. Two realities in sync… until everything breaks.",
    "project.watch": "WATCH VIDEO",
    "project.awardsTitle": "Awards",
    "project.award1Text": "LAAIMPA WINNERS APRIL 2026 - Los Angeles",
    "project.award1Certificate": "Certificate",
    "project.award2Text": "Zeal International Film Festival 2026 - Paris",
    "project.award2Certificate": "Certificate",
    "project.award3Text": "Hollywood Hype International Film Festival 2026 - USA",
    "project.award3Certificate": "Certificate",
    "project.award4Text": "FilmNest International Film Festival - 2026 - India",
    "project.award4Certificate": "Certificate",
    "project.award5Text": "Script Symphony Award 2026 - India",
    "project.award5Certificate": "Certificate",
    "project.award6": "Berlin Short Film Awards 2026 - Germany",
    "project.award6Certificate": "Certificate",
    "project.awardInterview": "Watch the POWER OFF interview",
    "project.finalistTitle": "Finalist",
    "project.finalist1": "Finalist AI Movie Awards 2026 - Mallorca",
    "project.finalist2": "Quarter-Finalist AI Film Awards 2026 - India",
    "project.finalist3": "Finalist AI London Film Festival 2026 - UK",
    "project.finalist4": "Filmovia International Film Festival 2026 - India",
    "project.finalist5Text": "Humro Cinema Film Fest 2026 - Nepal - Best AI Film",
    "project.finalist5Certificate": "Certificate",
    "project.finalist6Text": "Cinevista Oasis Film Awards 2026 - Indonesia - Best AI Film",
    "project.finalist6Certificate": "Certificate",
    "project.nominationTitle": "NOMINATION",
    "project.nomination1": "BAIFF - Burano Artificial Intelligence Film Festival 2026 - Italy",
    "project.nomination1Certificate": "Certificate",
    "project.nomination2": "38th Girona Film Festival 2026 - Spain",
    "project.nomination2Certificate": "Certificate",
    "project.officialSelectionTitle": "OFFICIAL SELECTION",
    "project.officialSelection1": "AI Film Awards & AI Ads Awards in Cannes 2026 - France",
    "project.officialSelection2": "TODO ES PROMPT 2026 - Chile",
    "project.officialSelection3": "IA en CORTO 2026 - Chile",
    "project.officialSelection4": "ICJ International Film Award 2026 - Ukraine",
    "project.officialSelection5": "SEOUL INTERNATIONAL AI Film Festival 2026 - South Korea",
    "project.officialSelection6": "Max Sir International Film Festival 2026 - Ukraine",
    "project.officialSelection7": "AI Film 3 - AI Film and Art Festival Arizona Year III - 2026 - USA",
    "project.officialSelection8": "Future Frames: Corfu International AI & Film Fest 2026 - Greece",
    "project.officialSelection9": "38th Girona Film Festival 2026 - Spain",
    "project.semiFinalistTitle": "SEMI-FINALIST",
    "project.semiFinalist1": "Cine Vista Oasis Film Awards 2026 - Indonesia",
    "project.platformsTitle": "Platforms where POWER OFF is featured",
    "project.platform1Name": "JAMESDRAKE TV",
    "project.platform1Description": "James Drake TV (JDTV) is a creative platform and YouTube channel focused on the dissemination of art, history, and science through the use of artificial intelligence to create cinematic narratives.",
    "project.platform2Name": "Cinferno",
    "project.platform2Description": "Selected to be part of the showcase of the year's top 100 AI films.",
    "project.culturalRecognitionTitle": "Cultural & Educational Recognition",
    "project.culturalRecognitionFestival": "Max Sir International Film Festival 2026 — Ukraine",
    "project.culturalRecognitionCertificate": "Certificate for Significant Cultural Contribution",
    "project.culturalRecognitionDescription1": "<em>POWER OFF</em> was recognized by the Max Sir International Film Festival for its contribution to cinema and its support of the festival’s educational initiative.",
    "project.culturalRecognitionDescription2": "As part of this project, <em>POWER OFF</em> will have the opportunity to be screened within cultural and educational programs across Ukraine, bringing cinema to young audiences in cities, towns, and villages and encouraging critical thinking, creativity, and interest in art and culture.",
    "project.culturalRecognitionLink": "View certificate",
    "project.techTitle": "Technologies used",
    "project.tech1": "Character and Environment Consistency by Nano Banana Pro",
    "project.tech2": "AI Video Generation Model by Kling 3.0",
    "project.tech3": "Sound by ElevenLabs",
    "project.tech4": "Music by Suno AI",
    "project.tech5": "Editing by Filmora 14",
    "friday.title": "FRIDAY",
    "friday.description1": "On an ordinary Friday, a teenager leaves home following an old routine. But something has changed. The streets are still there, the places feel familiar… and yet, things are not the way they used to be.",
    "friday.watch": "WATCH VIDEO",
    "friday.techTitle": "Technologies used",
    "friday.tech1": "Assisted by ChatGPT 5.5",
    "friday.tech2": "Character & Environment Design by Midjourney 8.1",
    "friday.tech3": "Character & Environment Consistency by GPT Image 2.0",
    "friday.tech4": "AI Video Generation Model by Seedance 2.0",
    "friday.tech5": "Music by Suno",
    "friday.tech6": "Editing by DaVinci Resolve",
    "friday.tech7": "Post-Production & Visual Effects by Adobe Photoshop & After Effects",
    "friday.creditsTitle": "Credits",
    "friday.credit1": "Concept, script, & direction: Raül Torres",
    "friday.credit2": "Character & Environment: Jordi Serra",
    "friday.officialSelectionTitle": "OFFICIAL SELECTION",
    "friday.officialSelection1Prefix": "LAAIMPA Los Angeles AI Motion Pictures Awards September 2026 - USA",
    "friday.officialSelection1Certificate": "Certificate",
    "unfurnished.title": "UNFURNISHED",
    "unfurnished.description1": "A couple buys an unfurnished apartment to begin a new chapter of their lives together. As the empty space gradually fills with furniture, memories, and everyday objects, the home evolves alongside the life they build within its walls.",
    "unfurnished.watch": "WATCH VIDEO",
    "unfurnished.semiFinalistTitle": "SEMI-FINALIST",
    "unfurnished.semiFinalist1Text": "Zeal International Film Festival 2026 - Paris",
    "unfurnished.semiFinalist1Certificate": "Certificate",
    "unfurnished.techTitle": "Technologies used",
    "unfurnished.tech1": "Assisted by ChatGPT 5.5",
    "unfurnished.tech2": "Character & Environment Consistency by GPT Image 2.0",
    "unfurnished.tech3": "AI Video Generation Model by Seedance 2.0 (Dreamina AI)",
    "unfurnished.tech4": "Editing by DaVinci Resolve",
    "strange.title": "STRANGE",
    "strange.description1": "In an abandoned factory, an unknown presence flees relentlessly to avoid capture. A relentless pursuit where fear and uncertainty shadow every step.",
    "strange.watch": "WATCH VIDEO",
    "strange.techTitle": "Technologies used",
    "strange.tech1": "Assisted by ChatGPT 5.5",
    "strange.tech2": "Character & Environment Design by Midjourney 8.1",
    "strange.tech3": "Character & Environment Consistency by GPT Image 2.0",
    "strange.tech4": "AI Video Generation Model by Seedance 2.0",
    "strange.tech5": "Music by Suno AI",
    "strange.tech6": "Editing by DaVinci Resolve",
    "reviver.title": "REVIVER",
    "reviver.description1": "REVIVEЯ is a reflection on the fragility of human decisions, the weight of fate, and the profound impact of those fleeting moments that can change a life forever.",
    "reviver.description2": "An intimate story about hope, second chances, and the thin line between an ordinary moment and an irreversible turning point.",
    "reviver.watch": "WATCH VIDEO",
    "reviver.techTitle": "Technologies used",
    "reviver.tech1": "Assisted by ChatGPT 5.5",
    "reviver.tech2": "Character & Environment Design by Midjourney 8.1",
    "reviver.tech3": "Character & Environment Consistency by GPT Image 2.0",
    "reviver.tech4": "AI Video Generation Model by Seedance 2.0",
    "reviver.tech5": "Music by Suno AI",
    "reviver.tech6": "Editing by Filmora 14",
    "elevator.title": "ELEVATOR",
    "elevator.description1": "A man enters an old elevator on a rainy night.",
    "elevator.description2": "As it descends, an unsettling sense of strangeness begins to take hold of him.",
    "elevator.description3": "Through silence, lingering glances, and an increasingly oppressive atmosphere, the journey leads him toward a place where nothing is quite as familiar as it seems.",
    "elevator.watch": "WATCH VIDEO",
    "elevator.finalistTitle": "Finalist",
    "elevator.finalist1": "SEOUL INTERNATIONAL AI Film Festival 2026 - South Korea",
    "elevator.finalist2": "Finalist AI London Film Festival 2026 - UK",
    "elevator.finalist3Text": "Zeal International Film Festival 2026 - Paris",
    "elevator.finalist3Certificate": "Certificate",
    "elevator.finalist4Text": "FilmNest International Film Festival - 2026 - India",
    "elevator.finalist4Certificate": "Certificate",
    "elevator.finalist5": "Future Frames: Corfu International AI & Film Fest 2026 - Greece",
    "elevator.finalist6": "Filmovia International Film Festival 2026 - India",
    "elevator.finalist7Text": "Script Symphony Award 2026 - India",
    "elevator.finalist7Certificate": "Certificate",
    "elevator.nomineeTitle": "Nomination",
    "elevator.nominee1Link": "Best Horror",
    "elevator.nominee1Rest": "Best Horror: LAAIMPA JUNE 2026 - Los Angeles",
    "elevator.techTitle": "Technologies used",
    "elevator.tech1": "Assisted by ChatGPT 5.5",
    "elevator.tech2": "Character and Environment Design by Midjourney 8.1",
    "elevator.tech3": "Character and Environment Consistency by GPT Image 2.0",
    "elevator.tech4": "AI Video Generation Model by Seedance 2.0",
    "elevator.tech5": "Music by Suno AI",
    "elevator.tech6": "Editing by Filmora 14",
    "jury.eyebrow": "Jury Member",
    "jury.title": "Jury Member - LAAIMPA Festival 2026",
    "jury.description": "Served as an international jury member for the 2026 edition of the festival, contributing to the evaluation and selection of AI-generated films alongside industry professionals.",
    "jury.certificate": "Official certificate issued by the LAAIMPA Festival Organizing Committee (May 2026).",
    "partnerships.eyebrow": "Creative Partnerships",
    "partnerships.title": "Official member of the Dreamina Creative Partner Program (CPP)",
    "partnerships.p1Start": "Selected as an official",
    "partnerships.linkText": "Dreamina Creative Partner",
    "partnerships.p1Rest": "in recognition of my creative portfolio and work in AI filmmaking. This partnership provides access to advanced tools, early releases and new opportunities for creative collaboration.",
    "partnerships.klingTitle": "Official member of the Kling AI Elite Creators Program",
    "partnerships.klingP1Start": "Selected by",
    "partnerships.klingBrand": "Kling AI",
    "partnerships.klingP1Rest": "in recognition of my creative work in AI filmmaking. As an Elite Creator, I have access to exclusive creator benefits, early access to new features, direct communication with the Kling team, and opportunities to collaborate within a global community of creators.",
    "platform.eyebrow": "Platform",
    "platform.title": "Shoowai Founding Creator",
    "platform.p1": "I have been invited to join Shoowai as a Founding Creator, an international platform dedicated to creators and filmmakers working with artificial intelligence.",
    "platform.p2": "Shoowai is designed as a curated and professional space where creators can showcase their projects, connect with other professionals, offer creative services, and share digital assets within a community focused on quality, innovation, and the new possibilities of AI filmmaking.",
    "platform.cta": "Visit Shoowai",
    "platform.shaikeTitle": "Shaike Certified Creator",
    "platform.shaikeP1Start": "I have been officially recognized as a ",
    "platform.shaikeP1Link": "Shaike Certified Creator",
    "platform.shaikeP1End": ", joining a curated community of AI filmmakers, visual artists, and creative storytellers whose work has been selected for its quality, originality, and innovation in AI-generated content.",
    "platform.shaikeP2": "Shaike is a platform dedicated to showcasing outstanding AI films and visual storytelling projects, connecting creators with a global audience interested in the future of artificial intelligence and creative expression.",
    "platform.shaikeP3": "Through this recognition, I share my work alongside other creators exploring the boundaries of generative filmmaking, AI-assisted storytelling, digital art, and emerging creative technologies.",
    "platform.shaikeCta": "Visit Shaike",
    "contact.eyebrow": "Contact",
    "contact.title": "Follow my work",
    "contact.linkedin": "LinkedIn",
    "contact.instagram": "Instagram",
    "contact.x": "X",
    "contact.tiktok": "TikTok",
    "contact.youtube": "YouTube",
    "footer.copyright": "© 2027 Raül Torres. Creative Portfolio.",
    "footer.tagline": "Cinema with AI, human perspective."
  },
  es: {
    "nav.skip": "Ir a las obras",
    "nav.menu": "Menú",
    "nav.label": "Navegación principal",
    "poster.buzz": "Cartel de BUZZ",
    "poster.andSpring": "Cartel de ... AND SPRING",
    "poster.friday": "Cartel de FRIDAY",
    "poster.unfurnished": "Cartel de UNFURNISHED",
    "poster.strange": "Cartel de STRANGE",
    "poster.reviver": "Cartel de REVIVER",
    "poster.elevator": "Cartel de ELEVATOR",
    "poster.powerOff": "Cartel de POWER OFF",
    "poster.neverSleepAgain": "Cartel de NEVER SLEEP AGAIN",
    "nav.awards": "Premios",
    "nav.credentials": "Jurado y colaboraciones",
    "hero.reel": "Videoportfolio",
    "hero.credit": "Fotograma de",
    "works.series": "Webseries",
    "works.shorts": "Cortometrajes",
    "film.blocked": "Tu navegador no permite verlo aquí. Puedes verlo en YouTube.",
    "film.play": "Ver el corto",
    "elevator.nominee1Certificate": "Certificado",
    "film.close": "Cerrar",
    "film.previous": "Anterior",
    "film.next": "Siguiente",
    "neverSleepAgain.eyebrow": "Una serie episódica de Raül Torres",
    "film.interview": "Entrevista",
    "film.youtube": "Abrir en YouTube",
    "film.series": "Ver los capítulos",
    "film.certificate": "Certificado",
    "works.film": "Cortometraje",
    "buzz.makingOf": "Cómo se hizo BUZZ",
    "awards.title": "Reconocimientos en festivales",
    "awards.all": "Todos",
    "awards.award": "Premios",
    "awards.honorable": "Menciones honoríficas",
    "awards.nominee": "Nominaciones",
    "awards.finalist": "Finalista",
    "awards.semifinalist": "Semifinalista",
    "awards.selection": "Selección oficial",
    "awards.one.award": "Premio",
    "awards.one.honorable": "Mención honorífica",
    "awards.one.nominee": "Nominación",
    "awards.one.finalist": "Finalista",
    "awards.one.semifinalist": "Semifinalista",
    "awards.one.selection": "Selección oficial",
    "awards.cardOne": "1 premio",
    "awards.cardMany": "{n} premios",
    "awards.cardFestivals": "Reconocido en festivales",
    "about.more": "Leer más sobre mi trabajo",
    "credentials.title": "Jurado y colaboraciones",
    "credentials.laaimpa": "Miembro del jurado internacional, 2026",
    "credentials.dreamina": "Programa Creative Partner (CPP)",
    "credentials.kling": "Programa Elite Creators",
    "credentials.shoowai": "Creador fundador",
    "credentials.shaike": "Creador certificado",
    "oneTake.description1": "Cada capítulo es un único plano secuencia, sin cortes. Su duración depende del modelo de vídeo con IA: 45 segundos con HappyWan o 30 con Seedance 2.5.",
    "neverSleepAgain.description1": "Una chica duerme. Alguien recorre su casa con el móvil en la mano y lo graba todo. Ella no se entera hasta que ve los vídeos.",
    "neverSleepAgain.start": "Ver desde el episodio 1",
    "neverSleepAgain.all": "Todos los episodios",
    "oneTake.tech7": "Efectos de sonido con ElevenLabs",
    "series.episodes": "Capítulos",
    "series.makingOf": "Cómo se hizo",
    "series.credits": "Créditos",
    "series.back": "Volver a",
    "oneTake.e1.number": "Capítulo 1",
    "series.watchOn": "Míralo en",
    "oneTake.fact11": "Plano",
    "oneTake.e1.fact1": "45 segundos",
    "oneTake.fact12": "Con los créditos",
    "oneTake.e1.fact2": "54,5 segundos",
    "oneTake.fact13": "Diálogo",
    "oneTake.e1.fact3": "No tiene",
    "oneTake.fact14": "Año",
    "oneTake.e1.shot1": "Los dos en la esclusa, con luz roja",
    "oneTake.e1.shot2": "La compuerta se abre detrás de ellos",
    "oneTake.e1.shot3": "Ella en el espacio, con la nave alejándose",
    "oneTake.e1.shot4": "El casco de ella, de frente",
    "oneTake.e1.shot5": "El casco de ella, de perfil",
    "oneTake.e1.shot6": "Los dos se encuentran otra vez",
    "oneTake.e1.making1": "Raül Torres rodó dentro de la escena con el móvil. Usó OnSetMobile, una herramienta para Blender que ha hecho él mismo. La cámara avanzaba por un raíl y él la inclinaba y ajustaba el giro, en una sola toma de 45 segundos.",
    "oneTake.e1.making2": "De esa toma sale la maqueta. El sonido de la mezcla sale del vídeo que generó HappyWan.",
    "oneTake.e1.part1": "Historia",
    "oneTake.e1.part2": "Escena",
    "oneTake.e1.part3": "Cámara",
    "oneTake.e1.part4": "Aspecto",
    "oneTake.e1.part5": "Imagen",
    "oneTake.e1.part6": "Color y luz",
    "oneTake.e1.part7": "Sonido",
    "oneTake.e1.part8": "El plano",
    "oneTake.e1.credit1": "Dirección",
    "oneTake.e1.credit4": "Raül Torres, con OnSetMobile",
    "oneTake.e1.credit5": "Vídeo e imágenes hechos con IA",
    "oneTake.e1.credit6": "HappyWan, Seedream y GPT Image",
    "oneTake.e1.credit7": "Programas",
    "oneTake.e1.credit8": "Blender y DaVinci Resolve",
    "series.watchEpisode": "Ver el capítulo",
    "oneTake.e1.synopsis": "Una pareja de astronautas pierde su nave y se queda sola en el espacio, unida por un cable. Cuando la luz del casco de ella pasa a rojo, tienen que decidir qué hacen con el tiempo que les queda.",
    "oneTake.e1.path": "El recorrido de la cámara",
    "oneTake.e1.pathText": "Empieza encajada entre los dos dentro de la esclusa, sale con ellos al espacio, rodea el casco de ella y los vuelve a encontrar juntos. Estos seis instantes son de los primeros 30 segundos del plano.",
    "oneTake.e1.final": "Imagen final: los dos astronautas en la esclusa, con luz roja",
    "oneTake.e1.blockout": "Maqueta de Blender: las mismas figuras, en verde y naranja",
    "oneTake.e1.compare": "Comparar la maqueta con la imagen final de «15 Seconds»",
    "oneTake.label01": "Maqueta",
    "oneTake.label11": "Imagen final",
    "oneTake.e1.compareNote": "Las dos son del segundo 2,5 del plano. Arrastra para compararlas.",
    "oneTake.e1.watchMaking": "Ver el making-of de «15 Seconds»",
    "oneTake.e1.makingVideo": "Cómo se hizo «15 Seconds», de la historia a la mezcla de sonido. Dura 2 minutos y 42 segundos, y no enseña el final del capítulo.",
    "oneTake.e2.number": "Capítulo 2",
    "oneTake.fact22": "Con la cámara lenta y los créditos",
    "oneTake.e2.fact2": "65,4 segundos",
    "oneTake.e2.shot1": "Los tejados de Girona y la Catedral, desde el aire",
    "oneTake.e2.shot2": "La moto, vista desde detrás, con la niña agarrada",
    "oneTake.e2.shot3": "La moto se inclina para girar en la plaza, con la policía detrás",
    "oneTake.e2.shot4": "La moto huye junto a la muralla, con la policía detrás",
    "oneTake.e2.shot5": "La moto llega a lo alto de la escalinata de la Catedral",
    "oneTake.e2.shot6": "La moto cruza la plaza de abajo hacia un arco",
    "oneTake.e2.making1": "El capítulo pasa en Girona, pero nada se ha filmado allí. Raül Torres eligió la escalinata de la Catedral y pidió que se pareciera todo lo posible a la real. Claude levantó el barrio en Blender a escala real. Las calles y las plantas de 282 edificios salen de OpenStreetMap, y las alturas, de un escaneado láser aéreo del Institut Cartogràfic i Geològic de Catalunya.",
    "oneTake.e2.making2": "Esta vez no se usó OnSetMobile, por la dificultad de la escena. El recorrido de la cámara lo hizo Claude, una IA, en Blender, con las indicaciones y la supervisión de Raül Torres.",
    "oneTake.e2.making3": "Una parte del sonido sale del vídeo de HappyWan. Otros sonidos se hicieron con ElevenLabs, una IA, o se fabricaron con código.",
    "oneTake.e2.part1": "El lugar",
    "oneTake.e2.part2": "Mapa y láser",
    "oneTake.e2.part3": "La ciudad",
    "oneTake.e2.part4": "La escalinata",
    "oneTake.e2.part6": "El vídeo",
    "oneTake.e2.part7": "Luz y color",
    "oneTake.e2.credit3": "Recorrido de la cámara",
    "oneTake.e2.credit4": "Claude, con las indicaciones y la supervisión de Raül Torres",
    "oneTake.e2.credit6": "HappyWan y GPT Image",
    "oneTake.e2.credit7": "Efectos de sonido hechos con IA",
    "oneTake.e2.credit11": "Datos del lugar",
    "oneTake.e2.credit12": "Mapa: © OpenStreetMap contributors, ODbL",
    "oneTake.e2.credit13": "Láser y foto aérea: © Institut Cartogràfic i Geològic de Catalunya, CC BY 4.0",
    "oneTake.e2.synopsis": "A primera hora de una mañana de invierno, alguien huye de la policía en moto por el casco antiguo de Girona, con una niña agarrada detrás. La persecución cruza las plazas y baja por la escalinata de la Catedral.",
    "oneTake.e2.pathText": "Empieza sobre los tejados, cae hasta la calle y sigue a la moto por detrás. En la plaza se le adelanta, baja la escalinata por delante de ella y, abajo, vuelve a quedarse detrás. Estos seis instantes son de los primeros 22 segundos del plano.",
    "oneTake.e2.final": "Imagen final: la moto se inclina en la plaza mojada, con un policía en moto detrás",
    "oneTake.e2.blockout": "Maqueta de Blender: las mismas motos y la misma plaza, con volúmenes sencillos",
    "oneTake.e2.compare": "Comparar la maqueta con la imagen final de «Hold On»",
    "oneTake.e2.compareNote": "Las dos son del segundo 11,2 del plano. Arrastra para compararlas.",
    "oneTake.e2.watchMaking": "Ver el making-of de «Hold On»",
    "oneTake.e2.makingVideo": "Cómo se recreó Girona para «Hold On», del mapa a la mezcla de sonido. Dura 3 minutos y 30 segundos, y no enseña el final del capítulo.",
    "oneTake.e3.number": "Capítulo 3",
    "oneTake.e3.fact1": "30 segundos",
    "oneTake.e3.fact2": "40,7 segundos",
    "oneTake.e3.shot1": "El soldado avanza por la trinchera, visto desde detrás",
    "oneTake.e3.shot2": "Un compañero se afeita junto a la entrada de un refugio",
    "oneTake.e3.shot3": "El soldado mira atrás",
    "oneTake.e3.shot4": "El soldado gira la cabeza al llegar a la esquina",
    "oneTake.e3.shot5": "Entre la niebla, otro compañero dispara por encima de los sacos",
    "oneTake.e3.shot6": "El compañero se vuelve y mira al soldado",
    "oneTake.e3.making1": "Claude, una IA, construyó la trinchera en Blender. Se inspiró en trincheras reales, sin copiar ninguna. Cada persona es un bloque de un color, porque así lo pidió Raül Torres.",
    "oneTake.e3.making2": "Seedance 2.5 recibió la maqueta y un texto, sin ninguna imagen, y generó los 30 segundos de una vez. Una parte del sonido sale de ese vídeo, y los efectos se hicieron con ElevenLabs, una IA.",
    "oneTake.e3.making3": "Esta vez la cámara es un proceso híbrido. Claude planificó el recorrido y Raül Torres lo aprobó. Después, él llevó la cámara con el móvil dentro de esa escena, con OnSetMobile, hasta el segundo 20. El recorrido final es de Claude, con sus indicaciones y su supervisión.",
    "oneTake.e3.part1": "La idea",
    "oneTake.e3.part2": "La trinchera",
    "oneTake.e3.part3": "El raíl",
    "oneTake.e3.part4": "El móvil",
    "oneTake.e3.part5": "Las dos cámaras",
    "oneTake.e3.part7": "El color",
    "oneTake.e3.part8": "El sonido",
    "oneTake.e3.credit5": "Recorrido final de la cámara",
    "oneTake.e3.credit7": "Vídeo hecho con IA",
    "oneTake.e3.synopsis": "En una guerra, un soldado avanza por una trinchera en busca de uno de sus propios compañeros.",
    "oneTake.e3.pathText": "Sigue al soldado por detrás, muy cerca de su espalda, y pasa junto a un compañero que se afeita. En la esquina de la trinchera gira con él, y entre la niebla aparece otro compañero, que dispara por encima de los sacos. Estos seis instantes son de los primeros 7 segundos del plano.",
    "oneTake.e3.final": "Imagen final: el soldado, de espaldas, y su compañero, que dispara entre la niebla",
    "oneTake.e3.blockout": "Maqueta de Blender: un bloque azul y otro amarillo en la misma trinchera",
    "oneTake.e3.compare": "Comparar la maqueta con la imagen final de «The Other Half»",
    "oneTake.e3.compareNote": "Las dos son del segundo 5,2 del plano. Arrastra para compararlas.",
    "oneTake.e3.watchMaking": "Ver el making-of de «The Other Half»",
    "oneTake.e3.makingVideo": "Cómo se hizo «The Other Half», de la trinchera en 3D al sonido. Dura 1 minuto y 52 segundos, y no enseña el final del capítulo.",
    "oneTake.e4.number": "Capítulo 4",
    "oneTake.e4.fact2": "55 segundos",
    "oneTake.e4.shot1": "La chica pelirroja ríe mientras el tren sube junto al mar",
    "oneTake.e4.shot2": "La chica de la cazadora vaquera se gira hacia su compañera",
    "oneTake.e4.shot3": "Las dos, de la mano, antes de la caída",
    "oneTake.e4.shot4": "Las dos gritan al empezar la caída",
    "oneTake.e4.shot5": "El tren gira y la vía morada queda detrás",
    "oneTake.e4.shot6": "El tren, boca abajo, con la trenza y los árboles colgando",
    "oneTake.e4.making1": "Claude, una IA, construyó la montaña rusa en Blender y calculó la caída con la gravedad y el rozamiento. En esa escena el tren no se mueve. Lo que cae y da la vuelta es el parque entero.",
    "oneTake.e4.making2": "HappyWan recibió la maqueta y un texto, sin ninguna imagen, y generó los 45 segundos de una vez. Los pasajeros de atrás no están en la maqueta. Los añadió HappyWan, porque así lo decidió Raül Torres.",
    "oneTake.e4.making3": "La cámara la movió Claude, con las indicaciones y la supervisión de Raül Torres. Él eligió un encuadre más bajo, para que se vieran las manos.",
    "oneTake.e4.making4": "Una parte del sonido sale del vídeo de HappyWan, y los efectos se hicieron con ElevenLabs, una IA.",
    "oneTake.e4.part2": "La vía",
    "oneTake.e4.part3": "El tren",
    "oneTake.e4.part4": "La cámara",
    "oneTake.e4.part5": "Boca abajo",
    "oneTake.e4.part8": "La caída",
    "oneTake.e4.synopsis": "Dos chicas se suben juntas a una montaña rusa. Entonces, el tren se para boca abajo.",
    "oneTake.e4.pathText": "Va fija al tren, delante de las dos. Por eso en pantalla siempre se las ve derechas, también cuando el tren está boca abajo y el mar queda arriba. Estos seis instantes son de los primeros 14 segundos del plano.",
    "oneTake.e4.final": "Imagen final: las dos chicas ríen en el tren, parado boca abajo, con el mar arriba",
    "oneTake.e4.blockout": "Maqueta de Blender: una figura azul y otra amarilla en el mismo tren, sin pasajeros detrás",
    "oneTake.e4.compare": "Comparar la maqueta con la imagen final de «New Year, New Us»",
    "oneTake.e4.compareNote": "Las dos son del mismo instante, con el tren parado boca abajo. Arrastra para compararlas.",
    "oneTake.e4.watchMaking": "Ver el making-of de «New Year, New Us»",
    "oneTake.e4.makingVideo": "Cómo se hizo «New Year, New Us», de la montaña rusa en Blender al sonido. Dura 1 minuto y 45 segundos, y no enseña el final del capítulo.",
    "oneTake.thanks": "Agradecimiento especial a Dreamina AI y a su Partner Program por hacer posible explorar y crear este tipo de cortometrajes impulsados por IA.",
    "oneTake.rights": "Todos los derechos reservados",
    "buzzMaking.d1.h": "Lejos",
    "buzzMaking.d1.p": "No se ve, muy arriba. Apenas se oye, nunca se va.",
    "buzzMaking.d2.h": "Media distancia",
    "buzzMaking.d2.p": "Cerca, pero fuera de plano: tras un muro, a su espalda.",
    "buzzMaking.d3.h": "Cerca",
    "buzzMaking.d3.p": "En el plano. Fuerte, con el eco de la fábrica.",
    "buzzMaking.d4.h": "A bordo",
    "buzzMaking.d4.p": "El punto de vista del propio dron.",
    "buzzMaking.pp.1s": "8 escenas",
    "buzzMaking.pp.1": "Guion",
    "buzzMaking.pp.3": "Rodaje en VR",
    "buzzMaking.pp.4": "Vídeo con IA",
    "buzzMaking.pp.6": "Montaje y color",
    "buzzMaking.st.0": "Capa 1 · Maqueta de Blender",
    "buzzMaking.st.1": "Capa 2 · Seedance 2.5",
    "buzzMaking.st.2": "Capa 3 · Corto terminado",
    "buzzMaking.s2.p1": "El tratamiento divide el corto en ocho escenas, una por archivo de rodaje. Su página más útil es una tabla sencilla: cómo acaba cada escena. Dónde están los dos personajes, qué lleva cada mano, dónde se quedó cada objeto. El vídeo con IA lo olvida todo entre un clip y el siguiente; esa tabla es la memoria.",
    "buzzMaking.s2.p2": "El guion siguió vivo durante el rodaje. Cuando una maqueta o un plano generado destapaban un problema, primero cambiaba el texto, y el cambio bajaba en un orden fijo a las maquetas, los prompts, el plan de sonido y el montaje. El guion solo lo cambia el director.",
    "buzzMaking.s2.h": "Un guion pensado para la continuidad",
    "buzzMaking.s3.p1": "Todo el lugar existe en Blender: una fábrica de ladrillo con su chimenea y sus silos, un patio vallado, una roca, dunas. El reparto es lo más simple posible. La madre es un cilindro azul, el niño uno amarillo, la mochila una caja verde y el dron un cuadricóptero rojo. Un visor oscuro marca hacia dónde mira cada figura.",
    "buzzMaking.s3.p2": "Solo se modela lo que tiene posición. Los gestos, el polvo y el atrezo pequeño se dejan para el prompt. Las figuras se animan en tiempo real a 24 fps, con velocidades creíbles (nadie corre a más de 5 m/s), y cada escena empieza exactamente donde acaba la anterior. Antes de rodar se mide todo: pies en el suelo, continuidad en los cortes, que nada atraviese nada.",
    "buzzMaking.alt.set_exterior": "Vista en Blender de la fábrica en el desierto",
    "buzzMaking.s3.c1": "El decorado: fábrica, patio y desierto.",
    "buzzMaking.alt.set_cast": "El reparto en Blender: cilindro azul, cilindro amarillo, dron rojo y caja verde",
    "buzzMaking.s3.c2": "El reparto: madre, hijo, dron y mochila.",
    "buzzMaking.alt.set_interior": "Vista en Blender del interior de la fábrica",
    "buzzMaking.s3.c3": "El interior de la fábrica, desde el portón.",
    "buzzMaking.s3.h": "La maqueta: una fábrica, dos cilindros y un dron rojo",
    "buzzMaking.s4.p1": "El director se pone unas Quest 3 y entra en la maqueta con OnSetVR, un complemento de rodaje en VR para Blender. El mando se convierte en una cámara: elige la lente, se agacha, sigue la carrera, espera a que los personajes lleguen hasta él. Cada toma es un vídeo de maqueta de 4 a 30 segundos con un movimiento de cámara en mano de verdad.",
    "buzzMaking.s4.p3": "OnSetVR es una herramienta creada por Raül Torres, el propio director, que la fue afinando mientras se rodaba el corto. Con ella se entra de forma inmersiva en el decorado 3D de Blender y se rueda cámara en mano, con muchas opciones para ajustar cada toma. Cada plano es tuyo de verdad, y el proyecto gana en autoría y trazabilidad.",
    "buzzMaking.s4.p2": "Antes de cada sesión hay una guía breve: qué pasa en cámara, en qué segundo y dónde ponerse. La escena corre en tiempo real, así que una toma se rueda como se rodaría en un plató.",
    "buzzMaking.vrVideo": "Cuatro vistas del mismo momento: la habitación, las gafas, la maqueta y el plano final",
    "buzzMaking.s4.c": "El mismo instante cuatro veces: la habitación, lo que se ve en las gafas, la toma de maqueta grabada y el plano final. (Rótulos en inglés.)",
    "buzzMaking.s4.h": "Rodar dentro de la maqueta",
    "buzzMaking.s5.p1": "Cada toma de maqueta va a Seedance 2.5 como referencia de movimiento. Con ella viajan las fichas de referencia de los personajes y los lugares, y un prompt que traduce los colores de la maqueta (el azul es la madre, el amarillo es el niño) y describe la luz, los gestos y el polvo. La posición del sol se calcula a partir de la toma real, para que las sombras caigan donde deben.",
    "buzzMaking.s5.p2": "Arrastra la barra de cada imagen. A la izquierda, lo que se rodó en VR; a la derecha, el mismo fotograma del clip generado.",
    "buzzMaking.alt.walk_b": "Plano final: la madre y el hijo caminan de la mano por las dunas",
    "buzzMaking.alt.block": "Maqueta del mismo fotograma",
    "buzzMaking.compare.block": "Comparar la maqueta y el plano final",
    "buzzMaking.t.final": "Plano final",
    "buzzMaking.s5.c1": "Escena 1. La caminata por el desierto.",
    "buzzMaking.alt.window_b": "Plano final: dos figuras cruzan un patio, vistas desde una ventana redonda",
    "buzzMaking.s5.c2": "Escena 2. El patio, desde la ventana redonda.",
    "buzzMaking.alt.hide_b": "Plano final: los dos corren por la fábrica",
    "buzzMaking.s5.c3": "Escena 3. Cruzando la nave.",
    "buzzMaking.alt.drone_b": "Plano final: un dron pequeño vuela bajo el techo de la fábrica",
    "buzzMaking.s5.c4": "Escena 3. El dron, dentro. En la maqueta es rojo solo para localizarlo; en el corto es gris mate.",
    "buzzMaking.s5.h3a": "Un plano, capa a capa",
    "buzzMaking.s5.p3": "Un plano empieza siendo dos cilindros en un patio gris. El encuadre, la farola, el muro del fondo y el sitio de cada figura ya están ahí. Las personas, el hormigón, la arena y las sombras largas llegan en la segunda capa. La tercera es el fotograma tal como sale en el corto terminado: etalonado y con su grano.",
    "buzzMaking.alt.yard_a": "Maqueta: un cilindro azul y otro amarillo cruzan el patio gris",
    "buzzMaking.alt.yard_b": "Plano generado: una madre y su hijo corren por el patio",
    "buzzMaking.alt.yard_c": "El mismo plano en el corto terminado, etalonado y con grano",
    "buzzMaking.l.2": "Seedance 2.5",
    "buzzMaking.l.3": "Etalonaje final + grano",
    "buzzMaking.s5.h3b": "Lo que salió mal y lo que enseñó",
    "buzzMaking.k1.h": "Sin imagen inicial generada",
    "buzzMaking.k1.p": "Generar una imagen fija para empezar cada clip rompía una y otra vez la continuidad: otro encuadre, otra luz. La solución fue dejar de hacerlo y usar como referencia de cada clip nuevo fotogramas del corto ya montado.",
    "buzzMaking.k2.h": "Primero el coste; dos intentos, por norma",
    "buzzMaking.k2.p": "Cada generación enseña su coste y espera el sí del director. La norma es dos intentos por plano; cuando un plano necesitó uno más, antes se cambiaron el prompt o las referencias.",
    "buzzMaking.k3.h": "Arreglar solo lo que falla",
    "buzzMaking.k3.p": "Cuando un tramo de un clip largo está mal, solo se regenera ese tramo. Si el problema es de ritmo, antes de generar nada se hace una prueba de velocidad gratis en el montaje.",
    "buzzMaking.k4.h": "Una mirada de fuera",
    "buzzMaking.k4.p": "Cuando el montaje parecía terminado, un espectador que no conocía la historia dijo que había partes que no se entendían. Se reabrió el montaje: se reescribieron algunas escenas, se aprovechó la mayor parte del material y solo se generaron los momentos que faltaban.",
    "buzzMaking.s5.h": "De la maqueta al plano final",
    "buzzMaking.s6.p1": "Solo hay una frase, susurrada, así que el miedo lo lleva la banda sonora. El dron se oye incluso cuando no está en el plano. Es un solo zumbido, hecho con ElevenLabs, afinado en la misma nota y colocado a cuatro distancias según dónde esté el dron en la historia.",
    "buzzMaking.s6.p2": "Alrededor: un ambiente para el interior de la fábrica y otro para el desierto abierto, pisadas ajustadas a la imagen y a la superficie que pisan, y respiraciones. Y silencios, colocados donde más pesan.",
    "buzzMaking.s6.h": "Sonido: el dron siempre está ahí",
    "buzzMaking.s7.p1": "El corto se montó en DaVinci Resolve mientras todavía se rodaba. La línea de tiempo del director pasó a ser el contexto de cada clip nuevo: antes de escribir un prompt se sacaban del montaje los fotogramas de los dos lados del hueco, y el plano nuevo tenía que encajar con su luz y su lugar.",
    "buzzMaking.s7.p2": "El etalonaje toma <em>Dune</em> como referencia: negros algo levantados, contraste suave y una saturación baja que respeta el ocre y la piel. Se hizo siempre en una línea de tiempo duplicada, guardando cada versión anterior, de modo que el montaje del director nunca corrió peligro. Encima, un último look de cine: negros más profundos, un poco de halación y de brillo en las luces y una viñeta suave.",
    "buzzMaking.alt.hide_c": "El plano en el corto terminado, con la luz que entra por las ventanas",
    "buzzMaking.alt.gen": "El mismo plano tal como se generó, antes del etalonaje",
    "buzzMaking.compare.gen": "Comparar el plano generado y el corto terminado",
    "buzzMaking.t.gen": "Tal como se generó",
    "buzzMaking.t.look": "Corto terminado",
    "buzzMaking.s7.c1": "El mismo fotograma tal como se generó y tal como sale en el corto terminado, con el etalonaje y el grano, hechos los dos en DaVinci Resolve.",
    "buzzMaking.s7.h3": "El ojo del dron",
    "buzzMaking.s7.p3": "El punto de vista del dron también se construye por capas. Una cámara pegada al dron en Blender da la trayectoria de vuelo; Seedance la convierte en un plano aéreo; el montaje añade un tratamiento de cámara de acción (ojo de pez, aberración de color, vibración, ruido de sensor) y, encima, una interfaz fría.",
    "buzzMaking.s7.p4": "Los clips se generaron a 720p. El etalonaje y el grano se hicieron en DaVinci Resolve, y el corto terminado se escaló después a 1080p.",
    "buzzMaking.alt.pov_a": "Maqueta vista desde el dron: dos figuras diminutas sobre la arena",
    "buzzMaking.alt.pov_b": "Plano aéreo generado: dos figuras diminutas corren por las dunas",
    "buzzMaking.alt.pov_c": "El mismo plano con tratamiento de cámara y una interfaz encima",
    "buzzMaking.l.4": "Look de cámara + interfaz",
    "buzzMaking.s7.c2": "La interfaz de esta página es una ilustración redibujada; la del corto lleva los textos de la historia.",
    "buzzMaking.s7.h": "Montaje, color y acabado",
    "buzzMaking.s8.p1": "Dirigió una sola persona, pero el trabajo se repartió como en un equipo pequeño. Doce conversaciones con Claude, cada una responsable de un único departamento y coordinadas por una sesión «ayudante de dirección»: guion, maquetas, VR, imagen, vídeo, sonido, música, montaje, cuentas de producción, redes sociales y método.",
    "buzzMaking.s8.p2": "Lo que lo hizo seguro fue un puñado de normas cortas:",
    "buzzMaking.r1.h": "Cada uno lo suyo",
    "buzzMaking.r1.p": "Una sesión solo toca sus archivos. Lo que es de otro departamento se pide, no se edita.",
    "buzzMaking.r2.h": "Copia antes de tocar",
    "buzzMaking.r2.p": "Una copia de seguridad con fecha antes de cada cambio, y una nota de cómo deshacerlo.",
    "buzzMaking.r3.h": "Un registro común",
    "buzzMaking.r3.p": "Cada sesión añade su entrada al final de un registro compartido. Nadie reescribe lo que ya hay.",
    "buzzMaking.r4.h": "Ningún gasto sin un sí",
    "buzzMaking.r4.p": "Primero el coste, y el sí es del director, dado a la sesión que va a generar.",
    "buzzMaking.r5.h": "Decir cuándo algo no cuadra",
    "buzzMaking.r5.p": "Si documentos, archivos y prompts no coinciden, la sesión lo dice y no elige por su cuenta.",
    "buzzMaking.r6.h": "Decide el director",
    "buzzMaking.r6.p": "El trabajo técnico se delega. Las decisiones creativas y el guion, no.",
    "buzzMaking.s8.h": "Un equipo de sesiones de IA",
    "buzzMaking.s9.h": "Lo que hemos aprendido",
    "buzzMaking.q1.h": "La maqueta manda.",
    "buzzMaking.q1.p": "Lo que no está en la maqueta, la IA se lo inventa. Posición, tiempos y cámara se deciden antes de generar.",
    "buzzMaking.q2.h": "El corto es su mejor referencia.",
    "buzzMaking.q2.p": "Los fotogramas del montaje aprobado mantienen la luz, la ropa y los objetos mejor que cualquier imagen nueva.",
    "buzzMaking.q3.h": "Saber el coste antes de pulsar el botón.",
    "buzzMaking.q3.p": "Recortar el vídeo de referencia al tramo exacto y parar en dos intentos.",
    "buzzMaking.q4.h": "Arreglar donde sale más barato.",
    "buzzMaking.q4.p": "El ritmo se arregla en el montaje y una luz algo desviada, en el etalonaje. Solo se regenera lo que no tiene arreglo.",
    "buzzMaking.q5.h": "Guardar después de cada toma.",
    "buzzMaking.q5.p": "Varias tomas de VR sobrevivieron solo en archivos de autoguardado. Una toma sin guardar no existe.",
    "buzzMaking.q6.h": "Un solo documento vigente para cada cosa.",
    "buzzMaking.q6.p": "Lo que se retira se aparta, nunca se borra, y todo el mundo trabaja con la misma lista de planos.",
    "buzzMaking.s9.h3n": "El rodaje en cifras",
    "buzzMaking.f1": "días de producción",
    "buzzMaking.f2": "escenas, un archivo de Blender cada una",
    "buzzMaking.f5": "tomas rodadas cámara en mano en VR, todas las escenas",
    "buzzMaking.f6": "clips generados con IA",
    "buzzMaking.f7": "planos en el montaje final",
    "buzzMaking.f8": "de duración",
    "buzzMaking.f3": "sesiones de IA, un director",
    "buzzMaking.f4": "frase de diálogo, susurrada",
    "buzzMaking.play": "Ver cómo se hizo",
    "buzzMaking.hero.lead": "Una madre y su hijo de ocho años cruzan el desierto y se refugian en una fábrica abandonada. Así se hizo el corto: una maqueta en 3D, una cámara en mano dentro de la realidad virtual y una IA que revela lo que se ha rodado.",
    "buzzMaking.s1.p1": "<em>Buzz</em> es un cortometraje de terror bélico de unos tres minutos y medio. Una madre y su hijo de ocho años cruzan el desierto a pie y se refugian en una fábrica abandonada. Solo hay una frase, susurrada: el miedo lo lleva el sonido, y los momentos más tensos son los de silencio.",
    "buzzMaking.s1.p2": "Se hizo en quince días, del 8 al 22 de noviembre de 2026, con un solo director, una cadena de producción virtual y un equipo de asistentes de IA. Esta página explica el proceso y deja la historia en paz, para que puedas ver el corto sin saber cómo acaba.",
    "buzzMaking.s1.pull": "La IA no pone en escena la película. Dónde está cada personaje, cuánto dura un plano y cómo se mueve la cámara se decide a mano. La IA revela ese material, como un laboratorio revela un negativo.",
    "buzzMaking.s9.h3": "Herramientas",
    "buzzMaking.tl.1": "Producción virtual",
    "buzzMaking.tl.3": "Imagen con IA",
    "buzzMaking.tl.5": "Plataforma de generación",
    "buzzMaking.tl.6": "Montaje, color y grano",
    "buzzMaking.tl.8": "Asistente de producción",
    "buzzMaking.vote.p": "<b>BUZZ — Behind the Scenes: Shooting an AI Film in VR</b> participa oficialmente en la Temporada 2 de los Chroma Awards, el concurso de cine y medios hechos con IA. Vota hoy para ayudarle a ganar un premio de una bolsa de más de 450.000 $.",
    "buzzMaking.vote": "Votar en los Chroma Awards",
    "neverSleepAgain.e1.number": "Episodio 01",
    "neverSleepAgain.e1.text": "Ella se despierta, mira el móvil… y grita.",
    "neverSleepAgain.e1.date": "Domingo 25 oct",
    "neverSleepAgain.e2.number": "Episodio 02",
    "neverSleepAgain.e2.text": "Ella duerme… pero alguien recorre la casa.",
    "neverSleepAgain.e2.date": "Lunes 26 oct",
    "neverSleepAgain.e3.number": "Episodio 03",
    "neverSleepAgain.e3.text": "Ella duerme… y la cámara se acerca a la cama.",
    "neverSleepAgain.e3.date": "Martes 27 oct",
    "neverSleepAgain.e4.number": "Episodio 04",
    "neverSleepAgain.e4.text": "Ella duerme… pero se oye una respiración que no es la suya.",
    "neverSleepAgain.e4.date": "Miércoles 28 oct",
    "neverSleepAgain.e5.number": "Episodio 05",
    "neverSleepAgain.e5.text": "Ella duerme… y el espejo sobre la cama lo ve todo.",
    "neverSleepAgain.e5.date": "Jueves 29 oct",
    "neverSleepAgain.e6.number": "Episodio 06",
    "neverSleepAgain.e6.text": "Ella duerme… pero alguien ya está dentro.",
    "neverSleepAgain.e6.date": "Viernes 30 oct",
    "neverSleepAgain.e7.number": "Episodio 07 · Episodio final",
    "neverSleepAgain.e7.text": "En la noche de Halloween descubriremos por fin la verdad. El gran final. ¡No te lo pierdas!",
    "neverSleepAgain.e7.date": "Sábado 31 oct · Noche de Halloween",
    "neverSleepAgain.episodesTitle": "Los episodios",
    "neverSleepAgain.episodesText": "Una serie de siete episodios, seis de unos 30 segundos y un final de 2:08 que llega la noche de Halloween.",
    "neverSleepAgain.m1.b2": "La casa",
    "neverSleepAgain.m1.b3": "Antes de que existiera un solo plano, existía una casa. Cada estancia de la serie se construyó en Blender con volúmenes simples y colores planos, sin texturas: un dormitorio, un baño, una habitación vacía, un pasillo, un salón-comedor, una cocina y una entrada, todo amueblado hasta las sillas de la mesa y el cuenco de la consola del pasillo.",
    "neverSleepAgain.m1.b4": "Por eso la casa nunca cambia. Cada episodio parte de una cámara colocada dentro de este mismo espacio, así que el pasillo de un episodio es el mismo pasillo del siguiente.",
    "neverSleepAgain.m1.b5cap0": "Toda la casa vista desde arriba",
    "neverSleepAgain.m1.b5alt0": "Plano de la casa visto desde arriba, sin techo: dormitorio, baño y habitación vacía arriba; pasillo en el centro; salón-comedor, cocina y entrada abajo.",
    "neverSleepAgain.m1.b5cap1": "Recorrido por el blockout · a doble velocidad",
    "neverSleepAgain.m1.b5alt1": "Recorrido por el blockout de la casa en Blender: dormitorio, pasillo, cocina y salón con colores planos.",
    "neverSleepAgain.m1.b6": "Hasta la luz se coloca aquí: el azul frío de la calle en las ventanas, las rayas de la farola entre las persianas, el brillo de un móvil. Son solo lámparas en Blender, pero les dicen a todos los pasos siguientes de dónde viene la noche.",
    "neverSleepAgain.m1.b7": "La noche en el etalonaje",
    "neverSleepAgain.m1.b8": "El blockout no es el aspecto final, y el vídeo generado tampoco. La noche se construye al final, en DaVinci Resolve Studio. Este barrido recorre las cuatro fases de un mismo plano: la vista de Blender, el render de referencia, la generación con Seedance 2.5 y el resultado etalonado. En el último fotograma casi todo se ha ido a negro. Solo sobreviven la luz del techo, los marcos de las puertas y la ventana cálida.",
    "neverSleepAgain.m1.b9cap0": "Blender → referencia → Seedance 2.5 → DaVinci Resolve",
    "neverSleepAgain.m1.b9alt0": "Un mismo plano del pasillo en cuatro fases: vista de Blender, render gris de referencia, vídeo generado con Seedance y resultado etalonado casi negro.",
    "neverSleepAgain.m1.b10": "El aspecto que buscábamos: negros profundos y aplastados, paredes de un verde azulado frío, luz cálida solo donde hay una fuente real —la ventana, los reflejos del suelo— y el acabado blando y granulado de una grabación de móvil por la noche.",
    "neverSleepAgain.m1.title": "La casa en Blender y la noche en el etalonaje",
    "neverSleepAgain.m2.b2": "Todos los planos de la serie siguen el mismo camino corto, de una cámara en Blender a un clip en la línea de tiempo.",
    "neverSleepAgain.m2.stepText1": "Se coloca una cámara dentro de la casa en Blender y se ensaya el movimiento: dónde empieza, dónde acaba y a qué ritmo avanza.",
    "neverSleepAgain.m2.step2": "Referencia",
    "neverSleepAgain.m2.stepText2": "El movimiento se renderiza como un clip corto de referencia en gris. Lleva la distribución del espacio, el encuadre y el movimiento de cámara. No lleva aspecto.",
    "neverSleepAgain.m2.step3": "Instrucciones",
    "neverSleepAgain.m2.stepText3": "Seedance 2.5, en Dreamina, recibe el clip de referencia, las imágenes de la escena y unas instrucciones escritas en inglés. Piden el pulso de un móvil en la mano y los sonidos reales de la habitación (pitido de grabación, clics, pasos, crujidos, roce de tela). Música, nunca.",
    "neverSleepAgain.m2.step4": "Revisión",
    "neverSleepAgain.m2.stepText4": "Cada resultado se compara con el plano. Cuando algo falla, se refuerzan las referencias y se vuelve a generar.",
    "neverSleepAgain.m2.step5": "Montaje y color",
    "neverSleepAgain.m2.stepText5": "Los planos que sobreviven pasan a DaVinci Resolve Studio, donde se unen y se etalonan (está en la primera parte).",
    "neverSleepAgain.m2.title": "De la referencia al plano",
    "neverSleepAgain.m3.b2": "Cada episodio quiere parecer lo que es dentro de la historia: una grabación hecha con un móvil. Esa sensación no sale de la imagen generada. Se construye encima, con Fusion, la página de composición que viene dentro de DaVinci Resolve Studio.",
    "neverSleepAgain.m3.step1": "Una composición por clip",
    "neverSleepAgain.m3.stepText1": "Cada plano entra en su propia composición de Fusion. El vídeo generado llega tal cual y nada queda incrustado en él: todo lo que viene después es una capa encima.",
    "neverSleepAgain.m3.step2": "El reproductor del móvil",
    "neverSleepAgain.m3.stepText2": "La interfaz de un móvil reproduciendo un vídeo se construye desde cero: fondos de color recortados con máscaras de rectángulo y elipse para el botón de pausa, la barra de progreso y el cursor; nodos de texto para el nombre del archivo (VID_0001, VID_0002, VID_0003…) y los tiempos; y fusiones animadas para que el cursor avance al ritmo del vídeo.",
    "neverSleepAgain.m3.step3": "La mirada del móvil",
    "neverSleepAgain.m3.stepText3": "Una cadena de pequeños ajustes da a la imagen el acabado blando y sobreprocesado de una cámara de móvil por la noche: una LUT nocturna, un levantamiento de las sombras, una reducción de ruido suave, un poco de nitidez y una viñeta.",
    "neverSleepAgain.m3.step4": "Arreglos dentro del plano",
    "neverSleepAgain.m3.stepText4": "Fusion también resuelve problemas. Igualar el color de un episodio con el anterior, aclarar una cara o, en Reflection, usar máscaras sobre la cabeza y el cuerpo del reflejo y una corrección de día a noche.",
    "neverSleepAgain.m3.b4": "Como cada capa es un elemento independiente, se puede ajustar cualquier detalle del móvil sin volver a generar el plano.",
    "neverSleepAgain.m3.title": "El móvil en Fusion",
    "neverSleepAgain.tool1.role": "Escenario",
    "neverSleepAgain.tool1.text": "La casa está recreada entera en 3D. Cada plano nace de una cámara colocada dentro de ese espacio, así la casa es siempre la misma.",
    "neverSleepAgain.tool2.role": "Imagen en movimiento",
    "neverSleepAgain.tool2.text": "Genera los vídeos a partir de las referencias de cada escena. Aquí se le da vida a la luz, a los movimientos de cámara y al pulso del móvil.",
    "neverSleepAgain.tool3.role": "Montaje y color",
    "neverSleepAgain.tool3.text": "Une los planos y construye la noche: etalonaje oscuro, negros potenciados y un acabado frío y sucio de grabación nocturna.",
    "neverSleepAgain.tool4.role": "Apoyo creativo",
    "neverSleepAgain.tool4.text": "Conectado a Blender y a Dreamina, ayuda a preparar las referencias y a escribir las instrucciones de cada plano.",
    "neverSleepAgain.toolsText": "La serie está hecha con inteligencia artificial y con 3D, bajo una dirección humana que decide cada plano. Esto es lo que hay detrás.",
    "neverSleepAgain.noteText": "Esta serie se ha inspirado en el cine de terror de los 90, en películas como Pesadilla en Elm Street y Scream, del gran Wes Craven. Este es mi homenaje.",
    "neverSleepAgain.noteTitle": "Nota de dirección",
    "neverSleepAgain.made": "Webserie creada por Raül Torres con herramientas de inteligencia artificial bajo dirección humana.",
    "neverSleepAgain.thanks": "Agradecimiento especial a Dreamina AI y a su Partner Program por hacer posible explorar y crear esta serie impulsada por IA.",
    "works.eyebrow": "OBRAS",
    "buzz.title": "BUZZ",
    "buzz.description1": "Una madre y su hijo de ocho años cruzan el desierto a pie y se refugian en una fábrica abandonada. Un cortometraje de terror bélico con una sola frase susurrada, rodado íntegramente en realidad virtual.",
    "buzz.watch": "VER VÍDEO",
    "buzz.meta.type": "Producción virtual",
    "buzz.meta.duration": "3 min 34 s",
    "buzz.meta.genre": "Terror bélico",
    "buzz.meta.year": "2026",
    "buzz.techTitle": "Tecnologías utilizadas",
    "buzz.tech1": "Producción virtual con Blender, Meta Quest 3 y OnSetVR",
    "buzz.tech2": "Modelo de generación de vídeo con IA: Seedance 2.5",
    "buzz.tech3": "Diseño de personajes y entornos con GPT 2.6, Seedream 5.5, Nano Banana 2.1 e Ideogram 4.5",
    "buzz.tech4": "Plataforma de generación con IA: Magnific",
    "buzz.tech5": "Sonido con ElevenLabs",
    "buzz.tech6": "Montaje y color con DaVinci Resolve",
    "buzz.tech7": "Asistente de producción con IA: Claude de Anthropic",
    "buzz.creditsTitle": "Créditos",
    "buzz.credit1": "Un cortometraje de Raül Torres",
    "oneTake.title": "ONE TAKE",
    "oneTake.meta.type": "Narrativa",
    "oneTake.meta.duration": "30 a 45 s por capítulo",
    "oneTake.meta.genre": "Antología / Drama",
    "oneTake.meta.year": "2026-2027",
    "oneTake.webseriesLink": "ENLACE DE LA WEBSERIE",
    "oneTake.techTitle": "Tecnologías utilizadas",
    "oneTake.tech1": "Asistido por Claude",
    "oneTake.tech2": "Diseño de personajes y entornos por Seedream 5.5 y GPT Image",
    "oneTake.tech3": "Maqueta 3D y previsualización con Blender",
    "oneTake.tech4": "Cámara operada con OnSetMobile, una herramienta creada por Raül Torres",
    "oneTake.tech5": "Modelos de generación de vídeo IA: HappyWan y Seedance 2.5",
    "oneTake.tech6": "Edición, color y mezcla de sonido con DaVinci Resolve Studio",
    "neverSleepAgain.title": "NEVER SLEEP AGAIN",
    "neverSleepAgain.meta.type": "Narrativa",
    "neverSleepAgain.meta.duration": "30 s por episodio",
    "neverSleepAgain.meta.genre": "Terror / Thriller psicológico",
    "neverSleepAgain.meta.year": "2026",
    "neverSleepAgain.webseriesLink": "ENLACE DE LA WEBSERIE",
    "neverSleepAgain.techTitle": "Tecnologías utilizadas",
    "neverSleepAgain.tech1": "Asistido por Claude Opus 5.5",
    "neverSleepAgain.tech2": "Diseño de personajes y entornos por Midjourney 8.2",
    "neverSleepAgain.tech3": "Consistencia de personajes y entornos por GPT Image 2.5",
    "neverSleepAgain.tech4": "Maquetas 3D y previsualización con Blender",
    "neverSleepAgain.tech5": "Modelo de generación de vídeo IA por Seedance 2.5",
    "neverSleepAgain.tech6": "Música y sonido por ElevenLabs",
    "neverSleepAgain.tech7": "Edición por DaVinci Resolve Studio",
    "meta.title": "Datos de la pieza",
    "meta.filmType": "Tipo",
    "meta.duration": "Duración",
    "meta.genre": "Género",
    "meta.subGenre": "Subgénero",
    "meta.year": "Año",
    "andSpring.meta.type": "Narrativo",
    "andSpring.meta.duration": "8 min 8 s",
    "andSpring.meta.genre": "Drama de danza / Experimental",
    "andSpring.meta.year": "2026",
    "friday.meta.type": "Animación",
    "friday.meta.duration": "2 min 12 s",
    "friday.meta.genre": "Drama nostálgico",
    "friday.meta.year": "2026",
    "unfurnished.meta.type": "Narrativo",
    "unfurnished.meta.duration": "1 min 30 s",
    "unfurnished.meta.genre": "Drama romántico",
    "unfurnished.meta.year": "2026",
    "strange.meta.type": "Narrativo",
    "strange.meta.duration": "1 min 30 s",
    "strange.meta.genre": "Thriller",
    "strange.meta.subGenre": "Suspense",
    "strange.meta.year": "2026",
    "reviver.meta.type": "Narrativo",
    "reviver.meta.duration": "1 min",
    "reviver.meta.genre": "Drama",
    "reviver.meta.subGenre": "Drama existencial",
    "reviver.meta.year": "2026",
    "elevator.meta.type": "Narrativo",
    "elevator.meta.duration": "4 min",
    "elevator.meta.genre": "Terror",
    "elevator.meta.subGenre": "Terror psicológico",
    "elevator.meta.year": "2026",
    "project.meta.type": "Narrativo",
    "project.meta.duration": "2 min",
    "project.meta.genre": "Drama",
    "project.meta.subGenre": "Impacto social",
    "project.meta.year": "2026",
    "nav.home": "Inicio",
    "nav.about": "Sobre mí",
    "nav.jury": "Jurado",
    "nav.works": "Obras",
    "nav.partnerships": "Colaboraciones",
    "nav.platform": "Plataforma",
    "nav.contact": "Contacto",
    "hero.eyebrow": "Raül Torres",
    "hero.title": "Portfolio Creativo",
    "hero.subtitle": "Cineasta con IA, educador en IA y jurado de festivales de cine",
    "hero.cta": "Ver las obras",
    "about.eyebrow": "Sobre mí",
    "about.title": "Una idea. Una historia. Un nuevo lenguaje.",
    "about.p1": "Soy un cineasta que explora la intersección entre <strong>el cine, la inteligencia artificial y la creatividad humana</strong>.",
    "about.p2": "Mi relación con el cine comenzó hace más de dos décadas, creando <strong>producciones independientes de bajo presupuesto</strong> impulsadas por una convicción que hoy sigue ocupando un lugar central en mi trabajo: <strong>las ideas, la emoción y la narrativa siempre deben estar por encima de la tecnología.</strong>",
    "about.p3": "Después de años trabajando con el cine tradicional y la creación audiovisual, la inteligencia artificial generativa ha abierto un nuevo capítulo en ese recorrido. Me ha proporcionado nuevas herramientas creativas y de producción para llevar a la pantalla historias, mundos e imágenes que antes solo podían existir en mi imaginación.",
    "about.p4": "Mi trabajo se centra especialmente en <strong>la narrativa visual, la atmósfera y la emoción</strong>. A través de mis películas, exploro temas como el comportamiento humano, la soledad, la identidad, la desconexión social, la memoria, el amor, la pérdida, la transformación y las contradicciones de la sociedad contemporánea.",
    "about.p5": "Proyectos como <strong>“… and spring”</strong>, una de mis películas más personales e íntimas, reflejan este enfoque al combinar narrativa visual, danza, música, simbolismo y emoción para explorar las relaciones humanas y el proceso de aceptar el cambio y la pérdida.",
    "about.p6": "Me interesa la IA no como fuente de creatividad, sino como una herramienta capaz de ampliar las posibilidades del cine sin dejar de estar al servicio de una visión claramente humana.",
    "about.p7": "Mis cortometrajes han sido <strong>seleccionados, nominados y premiados en festivales internacionales de cine y en festivales de cine con IA</strong>, obteniendo premios a la Mejor Película de IA, selecciones oficiales, nominaciones y reconocimientos como finalista en competiciones internacionales.",
    "about.p8": "Más allá de mi trabajo como cineasta, participo activamente en la comunidad emergente del cine con IA como <strong>miembro del jurado de festivales de cine, socio creativo de Dreamina, creador de élite de Kling AI, creador certificado de Shaike y creador fundador de Shoowai</strong>.",
    "about.p9": "Paralelamente a mi práctica cinematográfica, aporto más de <strong>20 años de experiencia en educación y formación docente</strong>. Esta doble perspectiva me permite no solo crear con tecnologías emergentes, sino también investigar, enseñar y reflexionar críticamente sobre cómo están transformando la creatividad, el lenguaje audiovisual y el propio proceso cinematográfico.",
    "about.p10": "Para mí, <strong>hacer cine con IA no consiste en pulsar un botón y generar contenido.</strong>",
    "about.p11": "Se trata de imaginar y escribir.<br>Dirigir y tomar decisiones.<br>Experimentar y descubrir.<br>Editar, trabajar el sonido, el ritmo y el silencio.<br>Fallar, iterar y volver a empezar.",
    "about.p12": "Y, sobre todo, <strong>tener algo que decir.</strong>",
    "about.quote": "\"Las herramientas de IA generativa caducan rápido, pero las historias perduran para siempre\"",
    "about.noteLabel": "Enfoque creativo",
    "about.note": "Narrativa visual<br>Emoción humana<br>Cine asistido por IA",
    "andSpring.title": "... AND SPRING",
    "andSpring.description1": "A través del cuerpo, la danza y el cambio de las estaciones, una mujer recorre un paisaje emocional en constante transformación. Cada estación deja una huella; cada movimiento, un recuerdo. Y después del invierno, la primavera siempre regresa.",
    "andSpring.watch": "VER VÍDEO",
    "andSpring.techTitle": "Tecnologías utilizadas",
    "andSpring.tech1": "Asistido por ChatGPT 5.6 Sol",
    "andSpring.tech2": "Diseño de personajes y entornos por Midjourney 8.2",
    "andSpring.tech3": "Consistencia de personajes y entornos por GPT Image 2.5",
    "andSpring.tech4": "Modelo de generación de vídeo IA por Seedance 2.5",
    "andSpring.tech5": "Música por Suno",
    "andSpring.tech6": "Edición por DaVinci Resolve Studio",
    "andSpring.awardsTitle": "PREMIOS",
    "andSpring.award1": "Clown International Film Festival 2026 - París",
    "andSpring.award2": "Los Angeles Film and Documentary Awards 2026 - EE. UU.",
    "andSpring.award3": "Hollywood Stage Script Film Competition 2026 - EE. UU.",
    "andSpring.award4": "Humro Cinema Film Fest 2026 - Nepal",
    "andSpring.honorableMentionTitle": "MENCIÓN HONORÍFICA",
    "andSpring.honorableMention1": "Athens International Monthly Art Film Festival 2026 - Grecia",
    "andSpring.honorableMention2": "Los Angeles Short Film Awards 2026 - EE. UU.",
    "andSpring.honorableMention3": "Tokyo Film and Screenplay Awards 2026 - Japón",
    "andSpring.nomineeTitle": "NOMINADO",
    "andSpring.nominee1": "LAAIMPA 2026 - Los Ángeles",
    "andSpring.nominee2": "The North Film Festival Madrid 2027 - España",
    "andSpring.certificate": "Certificado",
    "andSpring.finalistTitle": "FINALISTA",
    "andSpring.finalist1": "Elegant International Film Festival 2026 - India",
    "andSpring.finalist2": "Zeal International Film Festival 2026 - París",
    "andSpring.finalist3": "Spring Time International Film Festival 2026 - India",
    "project.title": "POWER OFF",
    "project.description1": "Por un lado, madre e hija sobreviven a la guerra. Por otro, viven en paz, ajenas. Los mismos momentos. Dos realidades sincronizadas… hasta que todo se rompe.",
    "project.watch": "VER VÍDEO",
    "project.awardsTitle": "Premios",
    "project.award1Text": "LAAIMPA WINNERS APRIL 2026 - Los Ángeles",
    "project.award1Certificate": "Certificado",
    "project.award2Text": "Zeal International Film Festival 2026 - París",
    "project.award2Certificate": "Certificado",
    "project.award3Text": "Hollywood Hype International Film Festival 2026 - EE. UU.",
    "project.award3Certificate": "Certificado",
    "project.award4Text": "FilmNest International Film Festival - 2026 - India",
    "project.award4Certificate": "Certificado",
    "project.award5Text": "Script Symphony Award 2026 - India",
    "project.award5Certificate": "Certificado",
    "project.award6": "Berlin Short Film Awards 2026 - Alemania",
    "project.award6Certificate": "Certificado",
    "project.awardInterview": "Ver la entrevista de POWER OFF",
    "project.finalistTitle": "Finalista",
    "project.finalist1": "Finalista en AI Movie Awards 2026 - Mallorca",
    "project.finalist2": "Cuartofinalista en AI Film Awards 2026 - India",
    "project.finalist3": "Finalista en AI London Film Festival 2026 - Reino Unido",
    "project.finalist4": "Filmovia International Film Festival 2026 - India",
    "project.finalist5Text": "Humro Cinema Film Fest 2026 - Nepal - Mejor Película de IA",
    "project.finalist5Certificate": "Certificado",
    "project.finalist6Text": "Cinevista Oasis Film Awards 2026 - Indonesia - Mejor Película de IA",
    "project.finalist6Certificate": "Certificado",
    "project.nominationTitle": "NOMINACIONES",
    "project.nomination1": "BAIFF - Burano Artificial Intelligence Film Festival 2026 - Italia",
    "project.nomination1Certificate": "Certificado",
    "project.nomination2": "38 Girona Film Festival 2026 - España",
    "project.nomination2Certificate": "Certificado",
    "project.officialSelectionTitle": "SELECCIÓN OFICIAL",
    "project.officialSelection1": "AI Film Awards & AI Ads Awards in Cannes 2026 - Francia",
    "project.officialSelection2": "TODO ES PROMPT 2026 - Chile",
    "project.officialSelection3": "IA en CORTO 2026 - Chile",
    "project.officialSelection4": "ICJ International Film Award 2026 - Ucrania",
    "project.officialSelection5": "SEOUL INTERNATIONAL AI Film Festival 2026 - Corea del Sur",
    "project.officialSelection6": "Max Sir International Film Festival 2026 - Ucrania",
    "project.officialSelection7": "AI Film 3 - AI Film and Art Festival Arizona Year III - 2026 - EE. UU.",
    "project.officialSelection8": "Future Frames: Corfu International AI & Film Fest 2026 - Grecia",
    "project.officialSelection9": "38 Girona Film Festival 2026 - España",
    "project.semiFinalistTitle": "SEMIFINALISTA",
    "project.semiFinalist1": "Cine Vista Oasis Film Awards 2026 - Indonesia",
    "project.platformsTitle": "Plataformas donde aparece POWER OFF",
    "project.platform1Name": "JAMESDRAKE TV",
    "project.platform1Description": "James Drake TV (JDTV) es una plataforma creativa y canal de YouTube centrado en la difusión del arte, la historia y la ciencia mediante el uso de inteligencia artificial para crear narrativas cinematográficas.",
    "project.platform2Name": "Cinferno",
    "project.platform2Description": "Seleccionado para formar parte del escaparate de las 100 mejores películas de IA del año.",
    "project.culturalRecognitionTitle": "Reconocimiento cultural y educativo",
    "project.culturalRecognitionFestival": "Max Sir International Film Festival 2026 — Ucrania",
    "project.culturalRecognitionCertificate": "Certificado por una contribución cultural significativa",
    "project.culturalRecognitionDescription1": "<em>POWER OFF</em> fue reconocida por el Max Sir International Film Festival por su contribución al cine y su apoyo a la iniciativa educativa del festival.",
    "project.culturalRecognitionDescription2": "Como parte de este proyecto, <em>POWER OFF</em> tendrá la oportunidad de proyectarse en programas culturales y educativos de toda Ucrania, acercando el cine al público joven de ciudades, pueblos y aldeas, y fomentando el pensamiento crítico, la creatividad y el interés por el arte y la cultura.",
    "project.culturalRecognitionLink": "Ver certificado",
    "project.techTitle": "Tecnologías utilizadas",
    "project.tech1": "Consistencia de personajes y entornos por Nano Banana Pro",
    "project.tech2": "Modelo de generación de vídeo IA por Kling 3.0",
    "project.tech3": "Sonido por ElevenLabs",
    "project.tech4": "Música por Suno AI",
    "project.tech5": "Edición por Filmora 14",
    "friday.title": "FRIDAY",
    "friday.description1": "Un viernes cualquiera, un adolescente sale de casa siguiendo una vieja rutina. Pero algo ha cambiado. Las calles siguen ahí, los lugares resultan familiares… y, sin embargo, las cosas ya no son como antes.",
    "friday.watch": "VER VÍDEO",
    "friday.techTitle": "Tecnologías utilizadas",
    "friday.tech1": "Asistido por ChatGPT 5.5",
    "friday.tech2": "Diseño de personajes y entornos por Midjourney 8.1",
    "friday.tech3": "Consistencia de personajes y entornos por GPT Image 2.0",
    "friday.tech4": "Modelo de generación de vídeo IA por Seedance 2.0",
    "friday.tech5": "Música por Suno",
    "friday.tech6": "Edición por DaVinci Resolve",
    "friday.tech7": "Posproducción y efectos visuales por Adobe Photoshop y After Effects",
    "friday.creditsTitle": "Créditos",
    "friday.credit1": "Concepto, guion y dirección: Raül Torres",
    "friday.credit2": "Personajes y entornos: Jordi Serra",
    "friday.officialSelectionTitle": "SELECCIÓN OFICIAL",
    "friday.officialSelection1Prefix": "LAAIMPA Los Angeles AI Motion Pictures Awards septiembre de 2026 - EE. UU.",
    "friday.officialSelection1Certificate": "Certificado",
    "unfurnished.title": "UNFURNISHED",
    "unfurnished.description1": "Una pareja compra un apartamento sin amueblar para comenzar una nueva etapa de sus vidas juntos. A medida que el espacio vacío se llena poco a poco de muebles, recuerdos y objetos cotidianos, el hogar evoluciona junto con la vida que construyen entre sus paredes.",
    "unfurnished.watch": "VER VÍDEO",
    "unfurnished.semiFinalistTitle": "SEMIFINALISTA",
    "unfurnished.semiFinalist1Text": "Zeal International Film Festival 2026 - París",
    "unfurnished.semiFinalist1Certificate": "Certificado",
    "unfurnished.techTitle": "Tecnologías utilizadas",
    "unfurnished.tech1": "Asistido por ChatGPT 5.5",
    "unfurnished.tech2": "Consistencia de personajes y entornos por GPT Image 2.0",
    "unfurnished.tech3": "Modelo de generación de vídeo con IA: Seedance 2.0 (Dreamina AI)",
    "unfurnished.tech4": "Edición por DaVinci Resolve",
    "strange.title": "STRANGE",
    "strange.description1": "En una fábrica abandonada, una presencia desconocida huye sin descanso para evitar ser capturada. Una persecución implacable donde el miedo y la incertidumbre acompañan cada paso.",
    "strange.watch": "VER VÍDEO",
    "strange.techTitle": "Tecnologías utilizadas",
    "strange.tech1": "Asistido por ChatGPT 5.5",
    "strange.tech2": "Diseño de personajes y entornos por Midjourney 8.1",
    "strange.tech3": "Consistencia de personajes y entornos por GPT Image 2.0",
    "strange.tech4": "Modelo de generación de vídeo con IA: Seedance 2.0",
    "strange.tech5": "Música por Suno AI",
    "strange.tech6": "Edición por DaVinci Resolve",
    "reviver.title": "REVIVER",
    "reviver.description1": "REVIVEЯ es una reflexión sobre la fragilidad de las decisiones humanas, el peso del destino y el profundo impacto de esos instantes fugaces que pueden cambiar una vida para siempre.",
    "reviver.description2": "Una historia íntima sobre la esperanza, las segundas oportunidades y la fina línea entre un momento ordinario y un punto de inflexión irreversible.",
    "reviver.watch": "VER VÍDEO",
    "reviver.techTitle": "Tecnologías utilizadas",
    "reviver.tech1": "Asistido por ChatGPT 5.5",
    "reviver.tech2": "Diseño de personajes y entornos por Midjourney 8.1",
    "reviver.tech3": "Consistencia de personajes y entornos por GPT Image 2.0",
    "reviver.tech4": "Modelo de generación de vídeo IA por Seedance 2.0",
    "reviver.tech5": "Música por Suno AI",
    "reviver.tech6": "Edición por Filmora 14",
    "elevator.title": "ELEVATOR",
    "elevator.description1": "Un hombre entra en un viejo ascensor en una noche lluviosa.",
    "elevator.description2": "Mientras desciende, una inquietante sensación de extrañeza empieza a apoderarse de él.",
    "elevator.description3": "A través del silencio, las miradas sostenidas y una atmósfera cada vez más opresiva, el viaje lo conduce hacia un lugar donde nada resulta tan familiar como parece.",
    "elevator.watch": "VER VÍDEO",
    "elevator.finalistTitle": "Finalista",
    "elevator.finalist1": "SEOUL INTERNATIONAL AI Film Festival 2026 - Corea del Sur",
    "elevator.finalist2": "Finalista en AI London Film Festival 2026 - Reino Unido",
    "elevator.finalist3Text": "Zeal International Film Festival 2026 - París",
    "elevator.finalist3Certificate": "Certificado",
    "elevator.finalist4Text": "FilmNest International Film Festival - 2026 - India",
    "elevator.finalist4Certificate": "Certificado",
    "elevator.finalist5": "Future Frames: Corfu International AI & Film Fest 2026 - Grecia",
    "elevator.finalist6": "Filmovia International Film Festival 2026 - India",
    "elevator.finalist7Text": "Script Symphony Award 2026 - India",
    "elevator.finalist7Certificate": "Certificado",
    "elevator.nomineeTitle": "Nominación",
    "elevator.nominee1Link": "Mejor terror",
    "elevator.nominee1Rest": "Mejor terror: LAAIMPA JUNIO 2026 - Los Ángeles",
    "elevator.techTitle": "Tecnologías utilizadas",
    "elevator.tech1": "Asistido por ChatGPT 5.5",
    "elevator.tech2": "Diseño de personajes y entornos por Midjourney 8.1",
    "elevator.tech3": "Consistencia de personajes y entornos por GPT Image 2.0",
    "elevator.tech4": "Modelo de generación de vídeo IA por Seedance 2.0",
    "elevator.tech5": "Música por Suno AI",
    "elevator.tech6": "Edición por Filmora 14",
    "jury.eyebrow": "Miembro del jurado",
    "jury.title": "Miembro del jurado - LAAIMPA Festival 2026",
    "jury.description": "Participé como miembro del jurado internacional en la edición 2026 del festival, contribuyendo a la evaluación y selección de películas generadas con IA junto a profesionales de la industria.",
    "jury.certificate": "Certificado oficial emitido por el Comité Organizador del Festival LAAIMPA (mayo de 2026).",
    "partnerships.eyebrow": "Colaboraciones creativas",
    "partnerships.title": "Miembro oficial del programa Dreamina Creative Partner (CPP)",
    "partnerships.p1Start": "Seleccionado como miembro oficial del programa",
    "partnerships.linkText": "Dreamina Creative Partner",
    "partnerships.p1Rest": "(CPP), en reconocimiento a mi portfolio creativo y mi trabajo en cine con IA. Esta colaboración proporciona acceso a herramientas avanzadas, lanzamientos anticipados y nuevas oportunidades de colaboración creativa.",
    "partnerships.klingTitle": "Miembro oficial del programa Kling AI Elite Creators.",
    "partnerships.klingP1Start": "Seleccionado por",
    "partnerships.klingBrand": "Kling AI",
    "partnerships.klingP1Rest": "en reconocimiento a mi trabajo creativo en cine con IA. Como Elite Creator, tengo acceso a beneficios exclusivos para creadores, acceso anticipado a nuevas funciones, comunicación directa con el equipo de Kling y oportunidades para colaborar dentro de una comunidad global de creadores.",
    "platform.eyebrow": "Plataforma",
    "platform.title": "Creador fundador en Shoowai",
    "platform.p1": "He sido invitado a unirme a Shoowai como Founding Creator, una plataforma internacional dedicada a creadores y cineastas que trabajan con inteligencia artificial.",
    "platform.p2": "Shoowai está concebida como un espacio curado y profesional donde los creadores pueden mostrar sus proyectos, conectar con otros profesionales, ofrecer servicios creativos y compartir recursos digitales dentro de una comunidad centrada en la calidad, la innovación y las nuevas posibilidades del cine con IA.",
    "platform.cta": "Visitar Shoowai",
    "platform.shaikeTitle": "Creador certificado en Shaike",
    "platform.shaikeP1Start": "He sido reconocido oficialmente como ",
    "platform.shaikeP1Link": "Shaike Certified Creator",
    "platform.shaikeP1End": ", uniéndome a una comunidad curada de cineastas de IA, artistas visuales y narradores creativos cuyo trabajo ha sido seleccionado por su calidad, originalidad e innovación en contenido generado con IA.",
    "platform.shaikeP2": "Shaike es una plataforma dedicada a mostrar películas de IA y proyectos de narrativa visual destacados, conectando a creadores con una audiencia global interesada en el futuro de la inteligencia artificial y la expresión creativa.",
    "platform.shaikeP3": "A través de este reconocimiento, comparto mi trabajo junto a otros creadores que exploran los límites del cine generativo, la narrativa asistida por IA, el arte digital y las tecnologías creativas emergentes.",
    "platform.shaikeCta": "Visitar Shaike",
    "contact.eyebrow": "Contacto",
    "contact.title": "Sigue mi trabajo",
    "contact.linkedin": "LinkedIn",
    "contact.instagram": "Instagram",
    "contact.x": "X",
    "contact.tiktok": "TikTok",
    "contact.youtube": "YouTube",
    "footer.copyright": "© 2027 Raül Torres. Portfolio Creativo.",
    "footer.tagline": "Cine con IA, mirada humana."
  }
};

// ---------------------------------------------------------------- Setup
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const films = $$("dialog.film");
const viewer = $("#viewer");
const theater = $("#theater");
const languageToggle = $("#language-toggle");
const menuToggle = $(".menu-toggle");
const header = $(".site-header");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(navigator.connection?.saveData);

// Recognition blocks inside each film, in the order the filters show them.
const categories = [
  ["award", ".project-awards"],
  ["honorable", ".project-honorable-mention"],
  ["nominee", ".project-nominee, .project-nomination"],
  ["finalist", ".project-finalist"],
  ["semifinalist", ".project-semi-finalist"],
  ["selection", ".project-official-selection"]
];

let currentLanguage = "en";
let currentCategory = "award";

const t = (key) => translations[currentLanguage][key] ?? key;

// ---------------------------------------------------------------- Language
function readLanguage() {
  const asked = new URLSearchParams(location.search).get("lang");
  if (asked === "en" || asked === "es") return asked;
  try {
    return localStorage.getItem("portfolio-language") === "es" ? "es" : "en";
  } catch {
    return "en";
  }
}

function applyLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;

  $$("[data-i18n]").forEach((element) => {
    const text = translations[language][element.dataset.i18n];
    if (text !== undefined) element.textContent = text;
  });
  $$("[data-i18n-html]").forEach((element) => {
    const text = translations[language][element.dataset.i18nHtml];
    if (text !== undefined) element.innerHTML = text;
  });

  $$("[data-i18n-alt]").forEach((image) => { image.alt = t(image.dataset.i18nAlt); });
  $$("[data-i18n-aria]").forEach((element) => element.setAttribute("aria-label", t(element.dataset.i18nAria)));

  // Videos with one version in each language.
  $$("[data-youtube-es]").forEach((link) => {
    const id = language === "es" ? link.dataset.youtubeEs : link.dataset.youtubeEn;
    link.href = link.href.replace(link.dataset.youtube, id);
    link.dataset.youtube = id;
  });

  // The button names the language it switches to.
  languageToggle.textContent = language === "en" ? "Español" : "English";
  languageToggle.lang = language === "en" ? "es" : "en";

  renderAwards();
}

languageToggle.addEventListener("click", () => {
  const next = currentLanguage === "en" ? "es" : "en";
  try {
    localStorage.setItem("portfolio-language", next);
  } catch { /* Private mode: the choice lasts until the page closes. */ }
  applyLanguage(next);
});

// ---------------------------------------------------------------- Awards, read from the films
function awardName(item) {
  const copy = item.cloneNode(true);
  // "Certificate" and the interview are links about the award, not part of its name.
  $$("a", copy).forEach((link) => {
    if (/certificate|interview/i.test(link.dataset.i18n)) link.remove();
  });
  return copy.textContent.replace(/\s+/g, " ").replace(/[\s-]+$/, "").trim();
}

function readAwards() {
  return films.flatMap((film) =>
    categories.flatMap(([category, selector]) =>
      $$(selector, film).flatMap((block) =>
        $$("li", block).map((item) => {
          const certificate = $(".award-certificate-link", item);
          return {
            category,
            film,
            name: awardName(item),
            certificate: certificate?.getAttribute("href")
          };
        })
      )
    )
  );
}

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// A festival laurel: what it won, the festival, where; and below, the film and its certificate.
function laurelCard(award) {
  let [festival, ...place] = award.name.split(" - ");
  let kind = t(`awards.one.${award.category}`);
  const placed = festival.match(/^((?:quarter-|cuarto)?finalista?)\s+(?:en\s+)?(.+)$/i);
  if (placed) [, kind, festival] = placed;

  const card = make("li");
  const wreath = make("div", "wreath");
  const text = make("p");
  text.append(make("span", "", kind), " ", make("strong", "", festival), " ");
  if (place.length) text.append(make("span", "", place.join(", ")));
  wreath.innerHTML = '<svg aria-hidden="true"><use href="#laurel"/></svg><svg aria-hidden="true"><use href="#laurel"/></svg>';
  wreath.firstChild.after(text);

  const links = make("p", "wreath-links");
  const film = make("a", "", $("h2", award.film).textContent);
  film.href = `#${award.film.id}`;
  links.append(film);
  if (award.certificate) {
    const link = make("a", "", t("film.certificate"));
    link.href = award.certificate;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `${t("film.certificate")}: ${award.name}`);
    links.append(" ", link);
  }
  card.append(wreath, links);
  return card;
}

function renderAwards() {
  const awards = readAwards();
  const present = categories.map(([id]) => id).filter((id) => awards.some((award) => award.category === id));

  const filters = $("#award-filters");
  const hadFocus = filters.contains(document.activeElement);
  filters.replaceChildren(
    ...[...present, "all"].map((id) => {
      const button = document.createElement("button");
      const count = document.createElement("strong");
      button.type = "button";
      button.setAttribute("aria-pressed", String(id === currentCategory));
      count.textContent = id === "all" ? awards.length : awards.filter((award) => award.category === id).length;
      button.append(count, " ", t(`awards.${id}`));
      button.addEventListener("click", () => {
        currentCategory = id;
        renderAwards();
      });
      return button;
    })
  );
  if (hadFocus) $('[aria-pressed="true"]', filters).focus();

  $("#award-list").replaceChildren(
    ...awards
      .filter((award) => currentCategory === "all" || award.category === currentCategory)
      .map(laurelCard)
  );

  $$("[data-recognition]").forEach((label) => {
    const own = awards.filter((award) => award.film.id === label.dataset.recognition);
    const won = own.filter((award) => award.category === "award").length;
    label.textContent =
      won > 1 ? t("awards.cardMany").replace("{n}", won)
      : won === 1 ? t("awards.cardOne")
      : own.length ? t("awards.cardFestivals")
      : "";
  });
}

// ---------------------------------------------------------------- Films: the address (#buzz) decides which one is open
const scrolls = new Map(); // Where each series was left when one of its episodes opened.
let lastFilm;
let opener; // The link on the page that opened the film: the focus goes back to it.
let openedHere = false;
const playsHere = location.protocol.startsWith("http"); // A page opened as a file cannot embed YouTube.

// A plain click plays the video in the page; with Ctrl or Shift the link opens as usual.
function staysHere(event) {
  if (!playsHere || event.ctrlKey || event.metaKey || event.shiftKey) return false;
  event.preventDefault();
  return true;
}

function makePlayer(play, title) {
  const player = make("iframe");
  player.title = title;
  player.dataset.video = play.dataset.youtube;
  player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  player.allowFullscreen = true;
  player.referrerPolicy = "strict-origin-when-cross-origin";
  player.src = `https://www.youtube.com/embed/${play.dataset.youtube}?autoplay=1&playsinline=1&rel=0&hl=${currentLanguage}&start=${play.dataset.start ?? 0}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  player.addEventListener("load", () => {
    player.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', "https://www.youtube.com");
  });
  return player;
}

function stopPlayer(film) {
  $("iframe", film)?.remove();
  $(".film-note", film)?.remove();
  $(".film-hero", film).classList.remove("has-player");
  $(".episode-video", film)?.classList.remove("is-playing");
  $(".film-now", film).textContent = "";
}

// ONE TAKE: its title is drawn in one stroke, with the red dot at the tip.
function drawTitle() {
  if (calm) return;
  const line = $("#take-line");
  const dot = $("#take-dot");
  const length = line.getTotalLength();
  const time = 3200;
  let start;
  const finish = () => {
    line.style.strokeDasharray = "";
    dot.setAttribute("cx", 2124);
    dot.setAttribute("cy", 0);
  };
  const step = (now) => {
    start ??= now;
    const part = Math.min((now - start) / time, 1);
    if (part === 1 || !line.isConnected || !$("#one-take").open) return finish();
    const drawn = length * (part < 0.5 ? 2 * part * part : 1 - (-2 * part + 2) ** 2 / 2);
    const tip = line.getPointAtLength(drawn);
    line.style.strokeDasharray = `${drawn} ${length * 2}`;
    dot.setAttribute("cx", tip.x);
    dot.setAttribute("cy", tip.y);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// NEVER SLEEP AGAIN: the sheet looks like a phone recording, with its counter running.
let recording;
function startRecording() {
  const started = Date.now();
  const show = () => {
    const seconds = Math.floor((Date.now() - started) / 1000);
    $("#rec-time").textContent = [seconds / 3600, (seconds / 60) % 60, seconds % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");
  };
  show();
  recording = setInterval(show, 1000);
}

function showFilmFromAddress() {
  const wanted = films.find((film) => `#${film.id}` === location.hash);
  const fromEpisode = Boolean(wanted && lastFilm?.dataset.parent === wanted.id);
  const left = films.find((film) => film !== wanted && film.open);
  if (left) {
    scrolls.set(left, left.scrollTop);
    left.close();
  }
  if (wanted && !wanted.open) {
    wanted.showModal();
    wanted.scrollTop = fromEpisode ? scrolls.get(wanted) ?? 0 : 0;
    const target = fromEpisode ? $(`a[href="#${lastFilm.id}"]`, wanted) : $("h2", wanted);
    target.focus({ preventScroll: true });
    if (wanted.id === "one-take" && !fromEpisode) drawTitle();
  }
  if (!wanted && lastFilm) opener?.focus({ preventScroll: true });
  clearInterval(recording);
  if (wanted?.id === "never-sleep-again") startRecording();
  lastFilm = wanted;
  document.body.classList.toggle("locked", Boolean(wanted));
}

films.forEach((film) => {
  // The arrows go through the films, or through the episodes of one series.
  const group = films.filter((item) => item.dataset.parent === film.dataset.parent);
  const index = group.indexOf(film);
  const bar = $(".film-bar", film);
  film.addEventListener("scroll", () => {
    bar.classList.toggle("is-solid", film.scrollTop > $(".film-hero", film).offsetHeight - 80);
  }, { passive: true });

  film.addEventListener("close", () => {
    stopPlayer(film);
    if (location.hash !== `#${film.id}`) return;
    if (openedHere) {
      history.back();
    } else {
      history.replaceState(null, "", film.dataset.parent ? `#${film.dataset.parent}` : location.pathname + location.search);
      showFilmFromAddress();
    }
  });

  $$("[data-step]", film).forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const next = group[(index + Number(button.dataset.step) + group.length) % group.length];
      location.replace(`#${next.id}`);
    });
  });

  $$("[data-back]", film).forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    film.close();
  }));

  $$("[data-scroll]", film).forEach((button) => {
    button.addEventListener("click", () => {
      const block = document.getElementById(button.dataset.scroll);
      block.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
      $("h3", block).focus({ preventScroll: true });
    });
  });

  // Every video of the sheet plays at the top of it: the film, the making of, an interview or one episode.
  // The making of a ONE TAKE episode, and each of its parts, plays in its own frame further down.
  $$("[data-youtube]", film).forEach((play) => play.addEventListener("click", (event) => {
    if (!staysHere(event)) return;
    stopPlayer(film);
    const box = play.closest(".episode-video");
    const now = box ? t("series.makingOf")
      : play.dataset.now ? t(play.dataset.now)
      : $(".card-title", play.closest("li") ?? play)?.textContent;
    const player = makePlayer(play, [$("h2", film).textContent, now].filter(Boolean).join(", "));
    if (box) {
      box.classList.add("is-playing");
      box.prepend(player);
      player.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
      player.focus({ preventScroll: true });
      return;
    }
    const hero = $(".film-hero", film);
    $(".film-now", film).textContent = now ?? "";
    hero.classList.add("has-player");
    hero.append(player);
    film.scrollTop = 0;
    player.focus({ preventScroll: true });
  }));
});

// The video portfolio has no sheet: it plays on top of the page.
$("#reel").addEventListener("click", (event) => {
  if (!staysHere(event)) return;
  const player = makePlayer(event.currentTarget, t("hero.reel"));
  $(".theater-screen", theater).replaceChildren(player);
  theater.showModal();
  player.focus({ preventScroll: true });
});
theater.addEventListener("close", () => $(".theater-screen", theater).replaceChildren());

// Blockout and final image, one over the other
$$(".compare input").forEach((range) => {
  range.addEventListener("input", () => range.parentElement.style.setProperty("--split", `${range.value}%`));
});

// BUZZ, layer by layer: blockout, generated shot and finished film, one over the other.
$$("[data-layers]").forEach((stack) => {
  const layers = $$(".layer", stack);
  const buttons = $$(".layer-steps button", stack);
  const names = stack.dataset.names?.split(" ");
  let shown = 0;
  let timer;
  const show = (index) => {
    shown = index;
    layers.forEach((layer, i) => layer.classList.toggle("is-on", i <= index));
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    if (!names) return;
    const label = $(".layer-name span", stack.parentElement);
    label.dataset.i18n = names[index];
    label.textContent = t(names[index]);
  };
  const stop = () => clearInterval(timer);
  let chosen = false;
  buttons.forEach((button, i) => button.addEventListener("click", () => {
    chosen = true;
    stop();
    show(i);
  }));
  if (calm) return show(layers.length - 1);
  new IntersectionObserver(([entry]) => {
    stop();
    if (entry.isIntersecting && !chosen) timer = setInterval(() => show((shown + 1) % layers.length), 3400);
  }, { threshold: 0.4 }).observe(stack);
});

// When YouTube refuses to play one video here (error 153: the browser hides the page's address),
// a note offers the link. The other videos, and this one again, can still be tried.
function blockedNote(id) {
  const note = make("p", "film-note");
  const text = make("span", "", t("film.blocked"));
  const link = make("a", "text-link", t("film.youtube"));
  text.dataset.i18n = "film.blocked";
  link.dataset.i18n = "film.youtube";
  link.href = `https://www.youtube.com/watch?v=${id}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  note.setAttribute("role", "status");
  note.append(text, " ", link);
  return note;
}

addEventListener("message", (event) => {
  if (event.origin !== "https://www.youtube.com" || typeof event.data !== "string" || !event.data.includes('"onError"')) return;
  const player = $$("iframe").find((frame) => frame.contentWindow === event.source);
  if (!player) return;
  const note = blockedNote(player.dataset.video);
  const film = player.closest(".film");
  if (film) {
    const box = player.closest(".episode-video");
    stopPlayer(film);
    (box ? $("div", box) : $(".film-heading", film)).append(note);
  } else {
    player.replaceWith(note);
  }
  $("a", note).focus();
});

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && !link.closest("dialog") && films.some((film) => `#${film.id}` === link.hash)) opener = link;
});

addEventListener("hashchange", (event) => {
  const before = new URL(event.oldURL).hash;
  const wasFilm = films.some((film) => `#${film.id}` === before);
  if (!wasFilm) openedHere = true;
  showFilmFromAddress();
});

$$("dialog").forEach((dialog) => {
  $("[data-close]", dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

// ---------------------------------------------------------------- Certificates open on top of the page
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="assets/images/certificates/"], a[href^="assets/images/partnerships/"]');
  if (!link || viewer.contains(link) || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();

  const original = link.getAttribute("href");
  const name = original.split("/").pop().replace(/\.\w+$/, "");
  const image = $("img", viewer);
  const item = link.closest(".film-recognition li:not(.platform-list li)");
  const title = link.getAttribute("aria-label") ?? (item ? awardName(item) : link.textContent);

  // A lighter copy lives in certificates/web; without one, the original is shown.
  image.onerror = () => {
    image.onerror = null;
    image.src = original;
  };
  image.src = `assets/images/certificates/web/${name}.webp`;
  image.alt = title;
  $("a", viewer).href = original;
  $("#viewer-title").textContent = title;
  viewer.showModal();
});

viewer.addEventListener("close", () => $("img", viewer).removeAttribute("src"));

// ---------------------------------------------------------------- Moving previews on the cards
function playPreview(card) {
  const video = $("video", card);
  if (!video.src) video.src = video.dataset.src;
  video.play().then(() => card.classList.add("is-playing")).catch(() => {});
}

function stopPreview(card) {
  const video = $("video", card);
  card.classList.remove("is-playing");
  video.pause();
  if (video.readyState) video.currentTime = 0;
}

if (!calm) {
  const cards = $$(".card").filter((card) => $("video", card));
  if (matchMedia("(hover: hover)").matches) {
    cards.forEach((card) => {
      $("video", card).loop = true;
      card.addEventListener("pointerenter", () => playPreview(card));
      card.addEventListener("pointerleave", () => stopPreview(card));
      card.addEventListener("focus", () => card.matches(":focus-visible") && playPreview(card));
      card.addEventListener("blur", () => stopPreview(card));
    });
  } else {
    // On touch screens each preview plays once, when its card is centred.
    const watcher = new IntersectionObserver(
      (entries) => entries.forEach(({ target, isIntersecting }) => (isIntersecting ? playPreview(target) : stopPreview(target))),
      { rootMargin: "-38% 0px -38% 0px" }
    );
    cards.forEach((card) => {
      $("video", card).addEventListener("ended", () => stopPreview(card));
      watcher.observe(card);
    });
  }
}

// ---------------------------------------------------------------- Header
function setMenu(open) {
  header.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
$$("#primary-navigation a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !header.classList.contains("menu-open")) return;
  setMenu(false);
  menuToggle.focus();
});
new IntersectionObserver(([entry]) => header.classList.toggle("is-solid", !entry.isIntersecting), {
  rootMargin: "-80px 0px 0px 0px"
}).observe($(".hero-content"));

applyLanguage(readLanguage());
showFilmFromAddress();

// Every spoken line in The Clockmaker's Midnight. Master Ansel remembers
// what Mira has done — examined the clock, taken the key, oiled the
// escapement, fitted the gear, read the stars — and his talk changes
// with the order she did it in: twelve stage memories track the repair
// itself, and seven order memories recall how she chose to do it (the
// journal read first, the bottle before the gear, the gear tried dry,
// the dial guessed, the slit opened early, the bell hesitated over, and
// the town looked at before the bell was rung for it).
// Ansel's journal on the bench can be re-read all night; its entries
// deepen as the repair advances. Each function returns an array of
// lines shaped { speaker, text }; the world queues them and the
// renderer shows them.

export function line(speaker, text) {
  return { speaker, text };
}

export function mira(text) {
  return line('Mira', text);
}

export function ansel(text) {
  return line('Master Ansel', text);
}

export function narrator(text) {
  return line('', text);
}

/** The opening exchange, the first time the shop floor is drawn. */
export function openingLines() {
  return [
    ansel('Midnight, and the great clock has stopped. The Dawn Festival bell must ring at sunrise, Mira.'),
    mira('Then we make it tick again, Master. Where do I start?'),
    ansel('With your eyes. Examine the pendulum clock — it has been trying to tell us something all week.'),
  ];
}

/** Examining the pendulum clock: the key's hiding place, told once. */
export function examineClockLines(state) {
  if (!state.flags.examinedClock) {
    return [
      mira(state.flags.journalFirst
        ? 'The pendulum is still. And... something glints inside the case — just where the journal said a clockmaker would hide a key.'
        : 'The pendulum is still. And... something glints inside the case.'),
      ansel('Ah — my brass key. I have kept it inside that clock for forty years. Take it, and open the workbench drawer.'),
      mira('You hid the key inside the clock?'),
      ansel('Where better? A clockmaker trusts no lock he did not make himself.'),
    ];
  }
  if (state.flags.clockRunning) {
    return [mira('Tick... tock. The old heart beats again. Ansel is pretending not to smile.')];
  }
  if (state.flags.gearInstalled) {
    return [mira('The pendulum waits, geared and oiled. It only needs the sky to tell it the hour.')];
  }
  if (state.flags.hasGear) {
    return [
      mira('Still silent — but the spare gear in my pocket is exactly the tooth this clock is missing upstairs.'),
      ansel('Oil first, gear second. Even the pendulum agrees with me, and it has not moved in hours.'),
    ];
  }
  return [mira('Still silent. The hands point at midnight, waiting for the tower to breathe again.')];
}

/** Talking to Ansel: his memory of Mira's work, in her order. Twelve
 *  stage memories follow the repair; seven order memories recall how she
 *  chose to do it, and surface beside the stage hint they belong to. */
export function talkToAnselLines(state) {
  const f = state.flags;
  if (state.dawn) {
    if (state.ending === 'quiet') {
      return [ansel('A quieter dawn than we planned, Mira. The town wakes all the same — and the moonpetal keeps its bloom for another year.')];
    }
    return [ansel('Listen to that bell. You did that, Mira. The town will wake to a festival because of you.')];
  }
  // STAGE-MEMORY 1: nothing examined yet
  if (!f.examinedClock) {
    return [
      ansel('Eyes first, hands second — that is the whole of clockmaking. Examine the pendulum clock.'),
      mira('And if it is only dusty?'),
      ansel('Then we shall have learned something cheaply. Go on.'),
    ];
  }
  // STAGE-MEMORY 2: clock examined, key not taken
  if (!f.hasKey) {
    const lines = [ansel('The brass key, Mira — inside the pendulum case, where I just told you. Take it before your memory files it under "later".')];
    // ORDER-MEMORY: journal read before the clock was examined
    if (f.journalFirst) lines.unshift(ansel('You read my journal before you ever looked at the clock. Curiosity first — a clockmaker’s vice, and his virtue.'));
    return lines;
  }
  // STAGE-MEMORY 3: key taken, gear not found
  if (!f.hasGear) {
    const lines = [ansel('You have the key. The workbench drawer holds a spare gear I cut last spring. Open it.')];
    // ORDER-MEMORY: oil bottle taken before the gear
    if (f.bottleBeforeGear) lines.push(ansel('Bottle before gear, I see — you pack for the journey before you know the road. Tonight, it will serve you well.'));
    return lines;
  }
  // STAGE-MEMORY 4: gear in hand, escapement not yet examined
  if (!f.examinedEscapement) {
    return [
      ansel('A gear in the hand is half a repair. Up the stairs — look at the escapement and tell me what ails it.'),
      mira('And if it is worse than a missing gear?'),
      ansel('Then we shall fix that too. One honest look at a time.'),
    ];
  }
  // STAGE-MEMORY 5: escapement seen dry, bottle not taken
  if (!f.hasBottle) {
    return [ansel('Dry as a sermon, that escapement. Take the oil bottle from the shelf — empty, mind you. The oil cask lives up in the tower room.')];
  }
  // STAGE-MEMORY 6: bottle taken, not yet filled
  if (!f.bottleFilled) {
    return [ansel('An empty bottle oils nothing but optimism. Fill it from the oil cask beside the escapement.')];
  }
  // STAGE-MEMORY 7: bottle filled, wheel not yet oiled
  if (!f.oiled) {
    const lines = [ansel('Oil first, gear second. A dry wheel eats a new gear for breakfast. I learned that in 1962, expensively.')];
    // ORDER-MEMORY: gear tried on the dry wheel
    if (f.gearTriedDry) lines.push(ansel('You felt the dry wheel refuse the gear once tonight. That lesson cost nothing but pride — the cheapest tuition in this shop.'));
    return lines;
  }
  // STAGE-MEMORY 8: oiled, gear not yet fitted
  if (!f.gearInstalled) {
    return [ansel('Now the gear. Fit it where the missing tooth gapes, and mind your fingers — brass remembers carelessness.')];
  }
  // STAGE-MEMORY 9: gear fitted, stars not yet read, clock not yet
  // running — a guessed dial that already set the tower ticking has
  // answered the sky's question, so later stages take over from here
  if (!f.chartRead && !f.clockRunning) {
    const lines = [
      ansel('The tower can move again, but to what time? Midnight is a lie the clock tells itself.'),
      mira('The star chart on the roof?'),
      ansel('Read the Clock constellation through the telescope. The sky keeps better time than we do.'),
    ];
    // ORDER-MEMORY: dial turned on a guess before the chart was read
    if (f.dialGuessed) lines.push(ansel('You turned the dial on a guess earlier. Let the sky answer properly this time.'));
    return lines;
  }
  // STAGE-MEMORY 10: stars read, clock not yet running
  if (!f.clockRunning) {
    if (f.dialGuessed) return [ansel('The constellation pointed to the fourth hour — no more guessing at the dial, Mira. Set it to IV, and let the weights do the rest.')];
    return [ansel('The constellation pointed to the fourth hour. Set the tower dial to IV, and let the weights do the rest.')];
  }
  // STAGE-MEMORY 11: clock running, moonlight slit still shut
  if (!f.slitOpen) {
    return [ansel('It ticks! Now — the moonpetal on the roof blooms only when moonlight touches it through the tower slit. Open the slit cover, quickly.')];
  }
  // STAGE-MEMORY 12: moonlight falling, moonpetal not yet gathered
  if (!f.hasPetal) {
    const lines = [ansel('Moonlight is falling through the slit. Up to the roof — if the moonpetal has bloomed, bring it to the dawn bell.')];
    // ORDER-MEMORY: slit opened before the clock could tick
    if (f.slitEarly) lines.push(ansel('You opened that slit once before the clock could sing — moonlight without music. Now both agree.'));
    // ORDER-MEMORY: hesitated at the bell without the flower
    if (f.bellWarned) lines.push(ansel('You hesitated at the bell, and rightly. A festival deserves its flower — the moonpetal is waiting on the roof.'));
    // ORDER-MEMORY: looked at the town below before ringing for it
    if (f.townSeen) lines.push(ansel('I saw you look down at the town a while, Mira. Good. A bell rung for people you have actually looked at rings truer.'));
    return lines;
  }
  const finalLines = [ansel('The bell, Mira. Ring the dawn bell with the moonpetal in hand, and let the festival begin.')];
  // ORDER-MEMORY: looked at the town below before ringing for it
  if (f.townSeen) finalLines.push(ansel('You looked at the town before you rang for it. Forty years of festivals, and that is still the whole secret.'));
  return finalLines;
}

/** Ansel's different hint when Mira reaches the roof too early. */
export function roofEarlyLines() {
  return [
    ansel('The stars can wait one hour, Mira. A clock that cannot move has no use for the time.'),
    mira('Escapement first, then?'),
    ansel('Escapement first. The telescope will still be here, being patient, as telescopes are.'),
  ];
}

/** Ansel's journal on the workbench: re-readable all night. Four
 *  entries, and the later ones only make sense — so only open — once
 *  Mira's repair has reached them. The journal teaches the night back
 *  to her in Ansel's own hand. */
export function journalLines(state) {
  const f = state.flags;
  const lines = [
    mira('Ansel’s journal, left open on the bench. In forty years he has never once told me not to read it.'),
    // JOURNAL-ENTRY 1: the key's hiding place (always readable)
    narrator('“The pendulum clock keeps my key. Forty years, and no thief thinks to look inside a clock.”'),
    mira('He hides things where only a clockmaker would look.'),
  ];
  if (f.examinedEscapement) {
    // JOURNAL-ENTRY 2: the 1962 lesson (opens once the escapement is seen)
    lines.push(
      narrator('“Oil first, gear second. In 1962 I fed a dry wheel a new gear and heard it scream. Never again.”'),
      mira('The page still smells faintly of almonds. Some lessons keep their scent.'),
    );
  }
  if (f.gearInstalled) {
    // JOURNAL-ENTRY 3: asking the sky (opens once the gear is fitted)
    lines.push(
      narrator('“When the tower cannot tell the hour, ask the sky. The Clock constellation keeps the true time; its hand points where the dial must go.”'),
      mira('He wrote the repair down before I ever made it.'),
    );
  }
  if (f.clockRunning) {
    // JOURNAL-ENTRY 4: the bell tradition (opens once the clock ticks)
    lines.push(
      narrator('“The moonpetal blooms for ticking and moonlight together. Ring the bell with the flower in hand, and the festival begins whole.”'),
      mira('Four entries, one whole night. He trusted the clock, the sky, and — I think — me.'),
    );
  }
  return lines;
}

/** The framed escapement blueprint beside the shop clock. */
export function blueprintLines(state) {
  if (state.flags.gearInstalled) {
    return [
      mira('The blueprint’s escapement, tooth for tooth. Upstairs, the real wheel now matches the drawing again.'),
      mira('Ansel draws the way he repairs: nothing decorative, nothing missing.'),
    ];
  }
  return [
    mira('A framed blueprint of the escapement, drawn in Ansel’s fine hand. One tooth is circled, again and again.'),
    mira('He has been worrying at that missing tooth for weeks. Tonight we answer it.'),
  ];
}

/** The rack of clockmaker's tools above the workbench. */
export function toolRackLines(state) {
  if (state.flags.hasGear) {
    return [
      mira('Screwdrivers, tweezers, a loupe — and one empty hook where the spare gear’s twin used to hang.'),
      mira('Every tool here has a story. Half of them end with “and then Ansel fixed it anyway.”'),
    ];
  }
  return [
    mira('A rack of clockmaker’s tools, each in its painted outline. Nothing here is ever “somewhere”.'),
    mira('Ansel says a tidy rack is a promise you make to your future self at 3 a.m.'),
  ];
}

/** Two pocket watches hanging on the shop wall. */
export function pocketWatchLines(state) {
  if (state.flags.clockRunning) {
    return [
      mira('Both pocket watches tick in sympathy with the tower now, a small chorus of agreement.'),
      mira('One is Ansel’s wedding watch. He winds it every Sunday and tells no one.'),
    ];
  }
  return [
    mira('Two pocket watches hang by their chains, both stopped at midnight like everything else tonight.'),
    mira('One is Ansel’s wedding watch. He winds it every Sunday and tells no one.'),
  ];
}

/** The bench candle in its brass holder. */
export function candleLines(state) {
  if (state.flags.clockRunning) {
    return [
      mira('The candle has burned low, keeping time in wax while the tower learned to tick again.'),
      mira('By sunrise it will be a brass dish and a memory. Ansel will light another without comment.'),
    ];
  }
  return [
    mira('A candle in a brass holder, standing guard over the workbench. Its light makes the brass glow like honey.'),
    mira('Ansel trims the wick every night at eleven. Rituals are just clocks you can hold.'),
  ];
}

/** Ansel's painted workshop rule in the tower room. */
export function workshopRuleLines(state) {
  if (state.flags.oiled) {
    return [
      mira('“OIL FIRST — GEAR SECOND.” I obeyed the sign, and the wheel thanked me by not screaming.'),
      mira('Somewhere downstairs, Ansel is pretending he never doubted me.'),
    ];
  }
  return [
    mira('Ansel’s rule, painted on the tower wall in letters too big to argue with: OIL FIRST. GEAR SECOND.'),
    mira('He says paint is cheaper than gears. He would know. 1962.'),
  ];
}

/** The blue escapement blueprint pinned in the tower room. */
export function towerBlueprintLines(state) {
  if (state.flags.gearInstalled) {
    return [
      mira('The tower blueprint, chalk-blue and exact. The fitted gear sits precisely where the drawing promised.'),
      mira('Paper first, brass second. Another of Ansel’s orders I have quietly adopted.'),
    ];
  }
  return [
    mira('A blue blueprint of the escapement, pinned beside the rule. The missing tooth is drawn in, hopeful as a wish.'),
    mira('Someone — Ansel — has annotated the margin: “oil, THEN gear, you old fool.”'),
  ];
}

/** The drive weights hanging on their chains. */
export function driveWeightsLines(state) {
  if (state.flags.clockRunning) {
    return [
      mira('The drive weights sink a finger’s width with every tick, spending their height to buy the town its time.'),
      mira('Gravity, patiently employed. Ansel calls it the cheapest apprentice he ever had.'),
    ];
  }
  return [
    mira('Two drive weights hang on chains from the dark above, ready to fall and power the clock.'),
    mira('They wait for the escapement’s permission. Everything in this tower waits for something.'),
  ];
}

/** The festival lantern strings across the roof parapet. */
export function festivalLanternLines(state) {
  if (state.flags.petalBloomed) {
    return [
      mira('Festival lanterns, strung across the parapet and waiting. The moonpetal has bloomed — one true bell-ring and the whole town lights up.'),
      mira('Every colour is a family that will wake to music. No pressure, bell.'),
    ];
  }
  return [
    mira('Festival lanterns, strung across the parapet and waiting. One true bell-ring at dawn and the whole town lights up.'),
    mira('They were hung at dusk by the whole street. Half the town is sleeping in its festival clothes.'),
  ];
}

/** The town clock tower on the skyline. */
export function townTowerLines(state) {
  if (state.flags.clockRunning) {
    return [
      mira('The town clock tower across the rooftops, its face dark — it takes its time from ours, and ours ticks again.'),
      mira('At dawn its keeper will set it by our bell. Two towers, one heartbeat.'),
    ];
  }
  return [
    mira('The town clock tower on the skyline, face dark. It takes its time from our tower — which is why the whole town is late tonight.'),
    mira('No pressure, Mira. Just a festival, a town, and forty years of Ansel’s pride.'),
  ];
}

/** The storm lantern at the chart table's left end. */
export function stormLanternLines(state) {
  if (state.flags.chartRead) {
    return [
      mira('The storm lantern that lit the star chart. Its flame leaned toward the fourth star, or I imagined it did.'),
      mira('Ansel says a good lantern never argues with the dark. It just outlasts it.'),
    ];
  }
  return [
    mira('A small storm lantern at the chart table’s end, flame steady in its glass. It has lit every chart Ansel ever read.'),
    mira('Brass, glass, and patience. The three materials of this entire tower.'),
  ];
}

/** The town below the parapet: dark windows waiting for the bell. */
export function townBelowLines(state) {
  if (state.dawn) {
    return [
      mira('Window after window catching the light — bakers, bell-keepers, children already awake and shouting about it.'),
      mira('The whole town, lit like a page Ansel would approve of. We did that with one bell and a flower.'),
    ];
  }
  if (state.flags.clockRunning) {
    return [
      mira('The town below, windows still dark — but our tower ticks again, and somewhere down there a keeper is listening.'),
      mira('One bell-ring and every window answers. Hold on, town. Almost.'),
    ];
  }
  return [
    mira('The town below the parapet: rooftops, chimneys, and a hundred dark windows sleeping in festival clothes.'),
    mira('They strung the lanterns at dusk and trusted us with the morning. No pressure, Mira.'),
  ];
}

/** Chalk tallies on the tower wall: one group per festival saved. */
export function chalkTallyLines(state) {
  if (state.flags.clockRunning) {
    return [
      mira('Chalk tallies on the tower wall, grouped in fives — one group for every festival this tower has saved.'),
      mira('There is room for one more group. Tonight’s. Ansel will chalk it himself and pretend his hand is steady.'),
    ];
  }
  return [
    mira('Chalk tallies on the tower wall, grouped in fives — Ansel counts every festival the tower has saved, in chalk, where the work happens.'),
    mira('The last group is unfinished. Tonight either completes it or leaves it hanging.'),
  ];
}

/** The labelled oil bottles left on the shop shelf. */
export function shelfBottleLines(state) {
  if (state.flags.clockRunning) {
    return [
      mira('The shelf bottles in their colours — almond, walnut, machine oil — each labelled in Ansel’s hand, each with its year.'),
      mira('The tall escapement bottle’s place stands empty, its work done upstairs. The shelf looks almost proud.'),
    ];
  }
  return [
    mira('The shelf bottles in their colours — almond, walnut, machine oil — each labelled in Ansel’s hand, each with its year.'),
    mira('The tall one’s place is empty; its bottle is in my hand, on its way to the tower. The rest keep their counsel.'),
  ];
}

/** Refusals and small observations, kept in one place for the world. */
export const LINES = {
  keyTaken: () => [mira('The brass key. Warm from the lamplight, heavy with forty years of hiding.')],
  drawerLocked: () => [mira('Locked. The drawer wants a key — and I know a clock that keeps one.')],
  drawerOpened: () => [
    mira('The key turns like it remembers the way.'),
    narrator('Inside the drawer: a spare gear, wrapped in oiled cloth.'),
  ],
  gearTaken: () => [mira('One spare gear, teeth perfect. Ansel cuts a gear the way poets cut lines.')],
  bottleRefused: () => [
    ansel('Not yet. That bottle is for the escapement, and you have not even looked at the clock yet.'),
    mira('Eyes first, hands second. I remember.'),
  ],
  bottleTaken: () => [mira('The oil bottle — empty. The cask in the tower room will fill it.')],
  bottleFilled: () => [mira('Filled to the brim. It smells of almonds and old machinery.')],
  escapementDry: () => [
    mira('The escapement wheel is bone dry, and one tooth is missing entirely.'),
    mira('It needs oil first, then a new gear. In that order.'),
  ],
  gearTooSoon: () => [
    mira('If I fit the gear now, the dry wheel will chew it to filings.'),
    ansel('Oil first, gear second. You remembered. Good.'),
  ],
  oiled: () => [mira('A drop on every pivot... there. The wheel sighs as it turns.')],
  gearFitted: () => [
    mira('The spare gear slides home with a soft, certain click.'),
    narrator('The escapement rocks once, testing its new tooth.'),
  ],
  chartTaken: () => [mira('The star chart. Someone — Ansel — has circled the Clock constellation in red ink.')],
  chartNeedsScope: () => [mira('The chart alone is just dots. Through the telescope, the constellation will tell me the hour.')],
  chartRead: () => [
    mira('Through the brass tube... there! The Clock constellation, its hand pointing at the fourth star.'),
    mira('The true time is the fourth hour. IV. I must set the tower dial to IV.'),
  ],
  dialTurned: (hour) => [mira(`The dial clicks to ${romanHour(hour)}. ${hour === 4 ? 'That is the constellation’s hour.' : 'Not the sky’s hour. Not yet.'}`)],
  clockStarts: () => [
    narrator('The weights sink. The escapement rocks — tick, tock, tick — and the whole tower hums.'),
    ansel('There she goes! Forty years I have loved that sound, and it still surprises me.'),
  ],
  slitOpened: () => [mira('The slit cover swings aside. A blade of moonlight falls through the tower, straight toward the roof garden.')],
  slitTooSoon: () => [mira('Moonlight alone will not bloom the petal while the clock sleeps. The ticking wakes it; the light opens it.')],
  petalClosed: () => [mira('The moonpetal is still closed, dreaming. It blooms when the clock ticks and moonlight finds it.')],
  petalTaken: () => [
    mira('It bloomed! White petals, gold heart, smelling of rain that has not fallen yet.'),
    narrator('The moonpetal glows faintly in Mira’s hand.'),
  ],
  bellTooSoon: () => [mira('The dawn bell will not ring true until the clock ticks and the moonpetal blooms. The festival deserves both.')],
  bellHesitate: () => [
    mira('The clock ticks true... but the moonpetal is not in my hand. The bell would ring for the clock alone.'),
    ansel('It would, Mira. A quieter dawn — the town wakes, but the festival loses its flower. Ring now, or fetch the bloom first. The choice is yours.'),
  ],
  dawn: () => [
    narrator('Mira rings the dawn bell. Its voice rolls over the rooftops as the sky turns gold.'),
    ansel('Midnight is over, Mira. You gave the town its morning back.'),
    mira('We did, Master. Now — breakfast, before the festival eats it all.'),
    narrator('THE END — The Festival Dawn. Thank you for playing.'),
  ],
  quietDawn: () => [
    narrator('Mira rings the dawn bell without the moonpetal. Its voice rolls over the rooftops as the sky turns gold.'),
    ansel('A quieter dawn than we planned. The town wakes all the same — and the moonpetal keeps its bloom for another year.'),
    mira('Next year, Master, we bring the flower.'),
    narrator('THE END — The Quiet Dawn. Thank you for playing.'),
  ],
  nothing: (label) => [mira(`The ${label.toLowerCase()} keeps its counsel.`)],
  cannotTake: (label) => [mira(`I cannot take the ${label.toLowerCase()} — and the town would notice if I did.`)],
  cannotTalk: (label) => [mira(`The ${label.toLowerCase()} is a poor conversationalist. Ansel is better company.`)],
};

/** Roman numerals for the tower dial, I through XII. */
export function romanHour(hour) {
  const table = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  return table[hour % 12];
}

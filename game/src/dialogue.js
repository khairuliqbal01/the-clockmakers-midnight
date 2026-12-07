// Every spoken line in The Clockmaker's Midnight. Master Ansel remembers
// what Mira has done — examined the clock, taken the key, oiled the
// escapement, fitted the gear, read the stars — and his talk changes with
// the order she did it in. Each function returns an array of lines shaped
// { speaker, text }; the world queues them and the renderer shows them.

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
      mira('The pendulum is still. And... something glints inside the case.'),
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

/** Talking to Ansel: his memory of Mira's work, in her order. */
export function talkToAnselLines(state) {
  const f = state.flags;
  if (state.dawn) {
    return [ansel('Listen to that bell. You did that, Mira. The town will wake to a festival because of you.')];
  }
  if (!f.examinedClock) {
    return [
      ansel('Eyes first, hands second — that is the whole of clockmaking. Examine the pendulum clock.'),
      mira('And if it is only dusty?'),
      ansel('Then we shall have learned something cheaply. Go on.'),
    ];
  }
  if (!f.hasKey) {
    return [ansel('The brass key, Mira — inside the pendulum case, where I just told you. Take it before your memory files it under "later".')];
  }
  if (!f.hasGear) {
    return [ansel('You have the key. The workbench drawer holds a spare gear I cut last spring. Open it.')];
  }
  if (!f.examinedEscapement) {
    return [
      ansel('A gear in the hand is half a repair. Up the stairs — look at the escapement and tell me what ails it.'),
      mira('And if it is worse than a missing gear?'),
      ansel('Then we shall fix that too. One honest look at a time.'),
    ];
  }
  if (!f.hasBottle) {
    return [ansel('Dry as a sermon, that escapement. Take the oil bottle from the shelf — empty, mind you. The oil cask lives up in the tower room.')];
  }
  if (!f.bottleFilled) {
    return [ansel('An empty bottle oils nothing but optimism. Fill it from the oil cask beside the escapement.')];
  }
  if (!f.oiled) {
    return [ansel('Oil first, gear second. A dry wheel eats a new gear for breakfast. I learned that in 1962, expensively.')];
  }
  if (!f.gearInstalled) {
    return [ansel('Now the gear. Fit it where the missing tooth gapes, and mind your fingers — brass remembers carelessness.')];
  }
  if (!f.chartRead) {
    return [
      ansel('The tower can move again, but to what time? Midnight is a lie the clock tells itself.'),
      mira('The star chart on the roof?'),
      ansel('Read the Clock constellation through the telescope. The sky keeps better time than we do.'),
    ];
  }
  if (!f.clockRunning) {
    return [ansel('The constellation pointed to the fourth hour. Set the tower dial to IV, and let the weights do the rest.')];
  }
  if (!f.slitOpen) {
    return [ansel('It ticks! Now — the moonpetal on the roof blooms only when moonlight touches it through the tower slit. Open the slit cover, quickly.')];
  }
  if (!f.hasPetal) {
    return [ansel('Moonlight is falling through the slit. Up to the roof — if the moonpetal has bloomed, bring it to the dawn bell.')];
  }
  return [ansel('The bell, Mira. Ring the dawn bell with the moonpetal in hand, and let the festival begin.')];
}

/** Ansel's different hint when Mira reaches the roof too early. */
export function roofEarlyLines() {
  return [
    ansel('The stars can wait one hour, Mira. A clock that cannot move has no use for the time.'),
    mira('Escapement first, then?'),
    ansel('Escapement first. The telescope will still be here, being patient, as telescopes are.'),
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
  dawn: () => [
    narrator('Mira rings the dawn bell. Its voice rolls over the rooftops as the sky turns gold.'),
    ansel('Midnight is over, Mira. You gave the town its morning back.'),
    mira('We did, Master. Now — breakfast, before the festival eats it all.'),
    narrator('THE END — The Clockmaker’s Midnight. Thank you for playing.'),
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

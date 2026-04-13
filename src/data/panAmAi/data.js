export const PANAMAI_DATA = {
  engineerMatrix: [
    {
      round: 1,
      ranges: [
        { min: 2, max: 3, result: "C" },
        { min: 4, max: 5, result: "B" },
        { min: 6, max: 8, result: "D" },
        { min: 9, max: 10, result: "E" },
        { min: 11, max: 12, result: "A" },
      ],
    },
    {
      round: 2,
      ranges: [
        { min: 2, max: 3, result: "E" },
        { min: 4, max: 5, result: "B" },
        { min: 6, max: 8, result: "D" },
        { min: 9, max: 10, result: "C" },
        { min: 11, max: 12, result: "A" },
      ],
    },
    {
      round: 3,
      ranges: [
        { min: 2, max: 3, result: "A" },
        { min: 4, max: 5, result: "D" },
        { min: 6, max: 8, result: "C" },
        { min: 9, max: 10, result: "B" },
        { min: 11, max: 12, result: "E" },
      ],
    },
    {
      round: 4,
      ranges: [
        { min: 2, max: 3, result: "C" },
        { min: 4, max: 5, result: "B" },
        { min: 6, max: 8, result: "D" },
        { min: 9, max: 10, result: "E" },
        { min: 11, max: 12, result: "A" },
      ],
    },
    {
      round: 5,
      ranges: [
        { min: 2, max: 3, result: "A" },
        { min: 4, max: 5, result: "E" },
        { min: 6, max: 8, result: "D" },
        { min: 9, max: 10, result: "B" },
        { min: 11, max: 12, result: "C" },
      ],
    },
    {
      round: 6,
      ranges: [
        { min: 2, max: 3, result: "E" },
        { min: 4, max: 5, result: "A" },
        { min: 6, max: 8, result: "C" },
        { min: 9, max: 10, result: "D" },
        { min: 11, max: 12, result: "B" },
      ],
    },
    {
      round: 7,
      ranges: [
        { min: 2, max: 3, result: "C" },
        { min: 4, max: 5, result: "B" },
        { min: 6, max: 8, result: "D" },
        { min: 9, max: 10, result: "A" },
        { min: 11, max: 12, result: "E" },
      ],
    },
  ],

  keepByRound: [
    { round: 1, keep: 10 },
    { round: 2, keep: 20 },
    { round: 3, keep: 10 },
    { round: 4, keep: 15 },
    { round: 5, keep: 20 },
    { round: 6, keep: 15 },
    { round: 7, keep: 0 },
  ],

  airports: [
    { roll: 2, city: "BOGOTA" },
    { roll: 3, city: "PORT OF SPAIN" },
    { roll: 4, city: "NEW DELHI" },
    { roll: 5, city: "WAKE" },
    { roll: 6, city: "NEW YORK" },
    { roll: 7, city: "MIAMI" },
    { roll: 8, city: "ROME" },
    { roll: 9, city: "SAN FRANCISCO" },
    { roll: 10, city: "HONG KONG" },
    { roll: 11, city: "PARIS" },
    { roll: 12, city: "SHANGHAI" },
  ],

  routes: {
    trimotor: [
      { roll: 2, from: "LISBON", to: "HORTA" },
      { roll: 3, from: "PORT OF SPAIN", to: "BOGOTA" },
      { roll: 4, from: "NEW YORK", to: "BERMUDA" },
      { roll: 5, from: "WAKE", to: "MIDWAY" },
      { roll: 6, from: "MIAMI", to: "NEW YORK" },
      { roll: 7, from: "MIAMI", to: "SAN JUAN" },
      { roll: 8, from: "MIAMI", to: "HAVANA" },
      { roll: 9, from: "SAN JUAN", to: "PORT OF SPAIN" },
      { roll: 10, from: "MANILA", to: "HONG KONG" },
      { roll: 11, from: "ROME", to: "PARIS" },
      { roll: 12, from: "PARIS", to: "LISBON" },

      { from: "BOGOTA", to: "LIMA" },
      { from: "SANTIAGO", to: "BUENOS AIRES" },
      { from: "BUENOS AIRES", to: "RIO DE JANEIRO" },
      { from: "NATAL", to: "BELEM" },
      { from: "BELEM", to: "PORT OF SPAIN" },
      { from: "BEIRUT", to: "ISTANBUL" },
      { from: "ISTANBUL", to: "ROME" },
      { from: "ROME", to: "TANGIER" },
    ],

    clipper: [
      { roll: 2, from: "PARIS", to: "REYKJAVIK" },
      { roll: 3, from: "LIMA", to: "SANTIAGO" },
      { roll: 4, from: "CALCUTTA", to: "KARACHI" },
      { roll: 5, from: "GUAM", to: "MANILA" },
      { roll: 6, from: "MIDWAY", to: "HONOLULU" },
      { roll: 7, from: "HAVANA", to: "MEXICO CITY" },
      { roll: 8, from: "MEXICO CITY", to: "SAN FRANCISCO" },
      { roll: 9, from: "WAKE", to: "GUAM" },
      { roll: 10, from: "HONG KONG", to: "CALCUTTA" },
      { roll: 11, from: "RIO DE JANEIRO", to: "NATAL" },
      { roll: 12, from: "TANGIER", to: "BATHURST" },

      { from: "HAVANA", to: "BOGOTA" },
      { from: "SEATTLE", to: "NOME" },
      { from: "REYKJAVIK", to: "GANDER" },
      { from: "LISBON", to: "BATHURST" },
    ],

    cruiser: [
      { roll: 2, from: "PORT OF SPAIN", to: "BUENOS AIRES" },
      { roll: 3, from: "NEW DELHI", to: "BEIJING" },
      { roll: 4, from: "NOME", to: "TOKYO" },
      { roll: 5, from: "KARACHI", to: "BEIRUT" },
      { roll: 6, from: "SAN FRANCISCO", to: "HONOLULU" },
      { roll: 7, from: "BERMUDA", to: "HORTA" },
      { roll: 8, from: "SAN FRANCISCO", to: "HONOLULU" },
      { roll: 9, from: "BATHURST", to: "NATAL" },
      { roll: 10, from: "BERMUDA", to: "HORTA" },
      { roll: 11, from: "NEW DELHI", to: "BEIRUT" },
      { roll: 12, from: "NEW YORK", to: "SEATTLE" },
    ],

    jet: [
      { roll: 1, from: "BERMUDA", to: "HORTA" },
      { roll: 2, from: "NEW DELHI", to: "ROME" },
      { roll: 3, from: "NEW YORK", to: "PARIS" },
      { roll: 4, from: "PARIS", to: "BEIJING" },
      { roll: 5, from: "SAN FRANCISCO", to: "TOKYO" },
      { roll: 6, from: "KARACHI", to: "BEIRUT" },
    ],
  },
  planeInventory: {
    trimotor: 12,
    clipper: 10,
    cruiser: 8,
    jet: 6,
  },
referencePhases: [
  {
    id: 1,
    title: "Event Phase",
    description:
      "Reveal and resolve the next event card corresponding to the current round.",
    aiRules: [
      "Standard rules — resolve the event card for the AI.",
    ],
  },
  {
    id: 2,
    title: "Engineer Phase",
    description:
      "Players take turns assigning Engineers to specific actions.",
    aiRules: [
      "App rolls 2 dice for AI to select an action space on the Engineer chart.",
      "App displays which section (A–E) the Engineer will be placed in.",
      "Destination Section (B): Roll 1d4. 1 = top-left, 2 = top-right, 3 = bottom-left, 4 = bottom-right.",
      "Plane Section (C): Take the largest plane available for AI.",
    ],
  },
  {
    id: 3,
    title: "Resolution Phase",
    description:
      "Players gain the benefits of their Engineer's actions.",
    aiRules: [
      "Airports Section (A): Roll 2 dice and choose the first available airport.",
      "Destinations Section (B): Discard the AI Destination cards but add the money to the AI budget.",
      "Planes Section (C): Take the largest available plane.",
      "Routes Section (D): For a maximum of two routes per phase, roll on the airplane chart for each available plane in inventory. No destination cards needed.",
      "Optional: Limit AI to no more than 2 routes max per round, except round 7.",
      "Directives Section (E): Choose for the AI player.",
    ],
  },
  {
    id: 4,
    title: "Pan Am Phase",
    description:
      "Pan Am expands and players earn income.",
    aiRules: [
      "AI keeps the amount of money specified in the corresponding chart based on round.",
      "Purchase as much stock as possible with the remainder.",
    ],
  },
],
};

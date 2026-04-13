export function rollDie(sides = 6) {
  return Math.floor(Math.random() * sides) + 1;
}

export function rollTwoDice() {
  const red = rollDie(6);
  const blue = rollDie(6);
  return {
    red,
    blue,
    total: red + blue,
  };
}

export function getEngineerLetter(engineerMatrix, round, rollTotal) {
  const row = engineerMatrix.find((entry) => entry.round === round);
  if (!row) return null;

  const match = row.ranges.find(
    (range) => rollTotal >= range.min && rollTotal <= range.max
  );

  return match?.result ?? null;
}

export function shiftLeftIfBlocked(letter, occupiedLetters) {
  const order = ["A", "B", "C", "D", "E"];
  const startIndex = order.indexOf(letter);

  if (startIndex === -1) return null;

  for (let i = startIndex; i >= 0; i -= 1) {
    const candidate = order[i];
    if (!occupiedLetters[candidate]) {
      return candidate;
    }
  }

  return null;
}

export function getKeepForRound(keepByRound, round) {
  return keepByRound.find((entry) => entry.round === round)?.keep ?? 0;
}

export function getLargestAvailablePlane(usedPlanes, planeInventory) {
  const priority = ["jet", "cruiser", "clipper", "trimotor"];

  for (const plane of priority) {
    const used = usedPlanes[plane] ?? 0;
    const total = planeInventory[plane] ?? 0;
    if (used < total) {
      return plane;
    }
  }

  return null;
}

export function getRequiredDiceForPlane(plane) {
  return plane === "jet" ? 1 : 2;
}

export function getAirportStartIndex(airports, roll) {
  return airports.findIndex((airport) => airport.roll === roll);
}

export function getRouteStartIndex(routes, roll) {
  return routes.findIndex((route) => route.roll === roll);
}

export function findNextAvailableAirport(airports, takenAirports, startIndex) {
  if (!airports.length || startIndex < 0) {
    return { result: null, message: "No airports available" };
  }

  for (let offset = 0; offset < airports.length; offset += 1) {
    const idx = (startIndex + offset) % airports.length;
    const airport = airports[idx];
    const isTaken = takenAirports[airport.city];

    if (!isTaken) {
      return { result: airport, index: idx, message: null };
    }
  }

  return { result: null, message: "No airports available" };
}

export function routeKey(route) {
  return `${route.from}__${route.to}`;
}

export function findNextAvailableRoute(routes, takenRoutes, startIndex) {
  if (!routes.length || startIndex < 0) {
    return { result: null, message: "No routes available" };
  }

  for (let offset = 0; offset < routes.length; offset += 1) {
    const idx = (startIndex + offset) % routes.length;
    const route = routes[idx];
    const isTaken = takenRoutes[routeKey(route)];

    if (!isTaken) {
      return { result: route, index: idx, message: null };
    }
  }

  return { result: null, message: "No routes available" };
}

export function canPlaceAnotherRouteThisRound({
  optionalCapEnabled,
  round,
  routesPlacedThisRound,
}) {
  if (!optionalCapEnabled) return true;
  if (round === 7) return true;
  return routesPlacedThisRound < 2;
}

export function formatPlaneName(plane) {
  return plane.charAt(0).toUpperCase() + plane.slice(1);
}
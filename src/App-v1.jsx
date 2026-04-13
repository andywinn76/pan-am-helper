import { useMemo, useState } from "react";
import { PANAMAI_DATA } from "./data/panAmAi/data.js";
import {
  canPlaceAnotherRouteThisRound,
  findNextAvailableAirport,
  findNextAvailableRoute,
  formatPlaneName,
  getAirportStartIndex,
  getEngineerLetter,
  getKeepForRound,
  getLargestAvailablePlane,
  getRequiredDiceForPlane,
  getRouteStartIndex,
  rollDie,
  rollTwoDice,
  routeKey,
  shiftLeftIfBlocked,
} from "./utils/panAmAi";
import SmallButton from "./components/SmallButton.jsx";

function Section({ title, children, right }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

function Chip({ active = false, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm transition ${
        active
          ? "border-slate-900 bg-slate-900 text-white"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}

function ToggleItem({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2">
      <span className="text-sm text-slate-700">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4"
      />
    </label>
  );
}

function RouteRow({ route, taken, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition ${
        taken
          ? "border-amber-300 bg-amber-50 text-amber-900"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      <span>
        {route.roll ? (
          <span className="mr-2 inline-flex min-w-8 justify-center rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
            {route.roll}
          </span>
        ) : (
          <span className="mr-2 inline-flex min-w-8 justify-center rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
            →
          </span>
        )}
        {route.from} → {route.to}
      </span>
      <span className="ml-3 text-xs font-medium">
        {taken ? "Taken" : "Open"}
      </span>
    </button>
  );
}

function AirportRow({ airport, taken, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition ${
        taken
          ? "border-amber-300 bg-amber-50 text-amber-900"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      <span>
        <span className="mr-2 inline-flex min-w-8 justify-center rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {airport.roll}
        </span>
        {airport.city}
      </span>
      <span className="ml-3 text-xs font-medium">
        {taken ? "Taken" : "Open"}
      </span>
    </button>
  );
}

export default function App() {
  const [round, setRound] = useState(1);
  const [redDie, setRedDie] = useState(null);
  const [blueDie, setBlueDie] = useState(null);
  const [singleDie, setSingleDie] = useState(null);
  const [manualLetter, setManualLetter] = useState("");
  const [occupiedLetters, setOccupiedLetters] = useState({
    A: false,
    B: false,
    C: false,
    D: false,
    E: false,
  });
  const [bTrackSize, setBTrackSize] = useState(6);
  const [bTrackPosition, setBTrackPosition] = useState(1);
  const [takenAirports, setTakenAirports] = useState({});
  const [takenRoutes, setTakenRoutes] = useState({});
  const [usedPlanes, setUsedPlanes] = useState({
    trimotor: 0,
    clipper: 0,
    cruiser: 0,
    jet: 0,
  });
  const [optionalRouteCap, setOptionalRouteCap] = useState(false);
  const [routesPlacedThisRound, setRoutesPlacedThisRound] = useState(0);
  const [log, setLog] = useState([
    "Ready. Roll engineer dice to begin the AI turn.",
  ]);

  const engineerTotal =
    redDie != null && blueDie != null ? redDie + blueDie : null;

  const engineerLetter = useMemo(() => {
    if (engineerTotal == null) return null;
    return getEngineerLetter(PANAMAI_DATA.engineerMatrix, round, engineerTotal);
  }, [engineerTotal, round]);

  const currentLetter = manualLetter || engineerLetter;
  const keepAmount = getKeepForRound(PANAMAI_DATA.keepByRound, round);

  const [openAiRules, setOpenAiRules] = useState({});
  const [GameplayReferenceOpen, setGameplayReferenceOpen] = useState(false);

  function toggleAiRules(phaseId) {
    setOpenAiRules((prev) => ({
      ...prev,
      [phaseId]: !prev[phaseId],
    }));
  }

  function toggleGameplayReference() {
    setGameplayReferenceOpen(!GameplayReferenceOpen);
  }

  function addLog(message) {
    setLog((prev) => [message, ...prev].slice(0, 20));
  }

  function handleRollEngineerDice() {
    const result = rollTwoDice();
    setRedDie(result.red);
    setBlueDie(result.blue);
    addLog(
      `Engineer roll: red ${result.red}, blue ${result.blue}, total ${result.total}.`,
    );
  }

  function handleRollSingleDie() {
    const value = rollDie(6);
    setSingleDie(value);
    addLog(`Rolled 1d6: ${value}.`);
    return value;
  }

  function clearDice() {
    setRedDie(null);
    setBlueDie(null);
    setSingleDie(null);
  }

  function handleResolveEngineer() {
    if (engineerTotal == null || !engineerLetter) {
      addLog("Roll the engineer dice first.");
      return;
    }

    if (engineerLetter === "B") {
      const value = rollDie(6);
      setSingleDie(value);

      const nextPosition =
        ((bTrackPosition - 1 + (value - 1)) % Math.max(1, bTrackSize)) + 1;
      setBTrackPosition(nextPosition);

      addLog(
        `Engineer result B: rolled ${value}. Place the AI engineer on B-track position ${nextPosition}. That becomes the new starting position next time.`,
      );
      return;
    }

    const slot = shiftLeftIfBlocked(engineerLetter, occupiedLetters);
    if (!slot) {
      addLog(
        `Engineer result ${engineerLetter}: no open slot found on ${engineerLetter} or to its left.`,
      );
      return;
    }

    setOccupiedLetters((prev) => ({ ...prev, [slot]: true }));

    if (engineerLetter === "C") {
      addLog(
        slot === "C"
          ? "Engineer result C: place engineer on C. AI always takes the biggest plane available."
          : `Engineer result C was blocked, so place on ${slot} instead. AI still takes the biggest plane available.`,
      );
      return;
    }

    addLog(
      slot === engineerLetter
        ? `Engineer result ${engineerLetter}: place engineer on ${slot}.`
        : `Engineer result ${engineerLetter} was blocked, so place on ${slot} instead.`,
    );
  }

  function handleResolveAirportA() {
    const result = rollTwoDice();
    setRedDie(result.red);
    setBlueDie(result.blue);

    const startIndex = getAirportStartIndex(
      PANAMAI_DATA.airports,
      result.total,
    );
    const found = findNextAvailableAirport(
      PANAMAI_DATA.airports,
      takenAirports,
      startIndex,
    );

    if (!found.result) {
      addLog(`A result: rolled ${result.total}. No airports available.`);
      return;
    }

    addLog(
      `A result: rolled ${result.total}. Choose ${found.result.city} as the first available airport.`,
    );
  }

  function handleResolveB() {
    addLog(
      "B result: discard the AI Destination cards and add the money to the AI budget.",
    );
  }

  function handleResolveC() {
    addLog("C result: use the standard rule.");
  }

  function handleResolveD() {
    const canPlace = canPlaceAnotherRouteThisRound({
      optionalCapEnabled: optionalRouteCap,
      round,
      routesPlacedThisRound,
    });

    if (!canPlace) {
      addLog(
        `D result: route cap reached for round ${round}. Optional cap blocks additional routes.`,
      );
      return;
    }

    const plane = getLargestAvailablePlane(
      usedPlanes,
      PANAMAI_DATA.planeInventory,
    );

    if (!plane) {
      addLog("D result: no planes available.");
      return;
    }

    const diceNeeded = getRequiredDiceForPlane(plane);
    const roll =
      diceNeeded === 1
        ? rollDie(6)
        : (() => {
            const result = rollTwoDice();
            setRedDie(result.red);
            setBlueDie(result.blue);
            return result.total;
          })();

    if (diceNeeded === 1) {
      setSingleDie(roll);
    }

    const routes = PANAMAI_DATA.routes[plane];
    const startIndex = getRouteStartIndex(routes, roll);
    const found = findNextAvailableRoute(routes, takenRoutes, startIndex);

    if (!found.result) {
      addLog(
        `D result: ${formatPlaneName(plane)} rolled ${roll}. No routes available.`,
      );
      return;
    }

    setUsedPlanes((prev) => ({
      ...prev,
      [plane]: prev[plane] + 1,
    }));
    setRoutesPlacedThisRound((prev) => prev + 1);

    addLog(
      `D result: ${formatPlaneName(plane)} rolled ${roll}. Place route ${found.result.from} → ${found.result.to}.`,
    );
  }

  function handleResolveE() {
    addLog("E result: choose for the AI player.");
  }

  function toggleAirport(city) {
    setTakenAirports((prev) => ({
      ...prev,
      [city]: !prev[city],
    }));
  }

  function toggleRoute(route) {
    const key = routeKey(route);
    setTakenRoutes((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  function nextRound() {
    setRound((prev) => Math.min(7, prev + 1));
    setRoutesPlacedThisRound(0);
    addLog("Advanced to next round. Routes placed this round reset.");
  }

  function previousRound() {
    setRound((prev) => Math.max(1, prev - 1));
    setRoutesPlacedThisRound(0);
    addLog("Moved back one round. Routes placed this round reset.");
  }

  function resetBoardTracking() {
    setOccupiedLetters({
      A: false,
      B: false,
      C: false,
      D: false,
      E: false,
    });
    setTakenAirports({});
    setTakenRoutes({});
    setUsedPlanes({
      trimotor: 0,
      clipper: 0,
      cruiser: 0,
      jet: 0,
    });
    setRoutesPlacedThisRound(0);
    setBTrackPosition(1);
    clearDice();
    setOpenAiRules({});
    addLog("Reset tracked board state, planes, routes, airports, and dice.");
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <header className="mb-6 rounded-3xl bg-slate-900 px-5 py-5 text-white shadow-lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold">Pan Am Solo AI Helper</h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-300">
                Vite + React helper for the simplified solo AI mode. Roll dice,
                resolve engineer placement, resolve A/B/C/D/E, and track routes,
                airports, and remaining planes.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <SmallButton onClick={previousRound} variant="secondary">
                Round -
              </SmallButton>
              <SmallButton onClick={nextRound} variant="secondary">
                Round +
              </SmallButton>
              <SmallButton onClick={resetBoardTracking} variant="secondary">
                Reset Game
              </SmallButton>
            </div>
          </div>
        </header>

        <div className="mb-6 grid gap-4 lg:grid-cols-4">
          <Section title="Round">
            <div className="text-4xl font-bold">{round}</div>
          </Section>

          <Section title="Engineer Dice">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-red-50 p-3 text-center">
                <div className="text-xs font-semibold uppercase text-red-700">
                  Red
                </div>
                <div className="mt-1 text-2xl font-bold">{redDie ?? "-"}</div>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-center">
                <div className="text-xs font-semibold uppercase text-blue-700">
                  Blue
                </div>
                <div className="mt-1 text-2xl font-bold">{blueDie ?? "-"}</div>
              </div>
              <div className="rounded-xl bg-slate-100 p-3 text-center">
                <div className="text-xs font-semibold uppercase text-slate-600">
                  1d6
                </div>
                <div className="mt-1 text-2xl font-bold">
                  {singleDie ?? "-"}
                </div>
              </div>
            </div>

            <div className="mt-3 text-sm text-slate-700">
              Total:{" "}
              <span className="font-semibold">
                {engineerTotal == null ? "-" : engineerTotal}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <SmallButton onClick={handleRollEngineerDice}>
                Roll Red + Blue
              </SmallButton>
              <SmallButton onClick={handleRollSingleDie} variant="secondary">
                Roll 1d6
              </SmallButton>
            </div>
          </Section>

          <Section title="Engineer Result">
            <div className="text-sm text-slate-600">Current chart letter</div>
            <div className="mt-1 text-4xl font-bold">
              {engineerLetter ?? "-"}
            </div>

            <div className="mt-4 text-sm text-slate-600">
              Manual override letter
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {["", "A", "B", "C", "D", "E"].map((letter) => (
                <Chip
                  key={letter || "auto"}
                  active={manualLetter === letter}
                  onClick={() => setManualLetter(letter)}
                >
                  {letter || "Auto"}
                </Chip>
              ))}
            </div>

            <div className="mt-4">
              <SmallButton onClick={handleResolveEngineer}>
                Resolve Engineer
              </SmallButton>
            </div>
          </Section>

          <Section title="B Track">
            <label className="block text-sm text-slate-600">Track size</label>
            <input
              type="number"
              min="1"
              value={bTrackSize}
              onChange={(e) =>
                setBTrackSize(Math.max(1, Number(e.target.value) || 1))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
            />

            <div className="mt-4 text-sm text-slate-600">Current position</div>
            <div className="mt-1 text-3xl font-bold">{bTrackPosition}</div>
          </Section>
        </div>

        <div className="mb-6 grid gap-4 lg:grid-cols-3">
          <Section title="Resolution Letter">
            <div className="text-5xl font-bold">{currentLetter || "-"}</div>
            <p className="mt-2 text-sm text-slate-600">
              Auto uses the engineer chart result. Manual override lets you test
              prompts directly.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <SmallButton onClick={handleResolveAirportA}>
                Resolve A
              </SmallButton>
              <SmallButton onClick={handleResolveB} variant="secondary">
                Resolve B
              </SmallButton>
              <SmallButton onClick={handleResolveC} variant="secondary">
                Resolve C
              </SmallButton>
              <SmallButton onClick={handleResolveD}>Resolve D</SmallButton>
              <SmallButton onClick={handleResolveE} variant="secondary">
                Resolve E
              </SmallButton>
            </div>
          </Section>

          <Section title="Engineer Slot Occupancy">
            <div className="grid grid-cols-2 gap-2">
              {["A", "B", "C", "D", "E"].map((letter) => (
                <ToggleItem
                  key={letter}
                  label={`Slot ${letter} taken`}
                  checked={occupiedLetters[letter]}
                  onChange={() =>
                    setOccupiedLetters((prev) => ({
                      ...prev,
                      [letter]: !prev[letter],
                    }))
                  }
                />
              ))}
            </div>
          </Section>

          <Section
            title="Round Route Cap"
            right={
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={optionalRouteCap}
                  onChange={(e) => setOptionalRouteCap(e.target.checked)}
                />
                Enable
              </label>
            }
          >
            <div className="text-sm text-slate-700">
              Routes placed this round:{" "}
              <span className="font-semibold">{routesPlacedThisRound}</span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Optional rule: max 2 routes per round, except round 7.
            </p>
          </Section>
        </div>

        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <Section title="Plane Inventory">
            <div className="grid gap-2">
              {Object.entries(PANAMAI_DATA.planeInventory).map(
                ([plane, total]) => {
                  const used = usedPlanes[plane];
                  const remaining = total - used;

                  return (
                    <div
                      key={plane}
                      className="rounded-xl border border-slate-200 px-3 py-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">
                            {formatPlaneName(plane)}
                          </div>
                          <div className="text-sm text-slate-600">
                            Used {used} / {total}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-sm text-slate-500">
                            Remaining
                          </div>
                          <div className="text-xl font-bold">{remaining}</div>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <SmallButton
                          onClick={() =>
                            setUsedPlanes((prev) => ({
                              ...prev,
                              [plane]: Math.min(total, prev[plane] + 1),
                            }))
                          }
                        >
                          +1 Used
                        </SmallButton>
                        <SmallButton
                          variant="secondary"
                          onClick={() =>
                            setUsedPlanes((prev) => ({
                              ...prev,
                              [plane]: Math.max(0, prev[plane] - 1),
                            }))
                          }
                        >
                          -1 Used
                        </SmallButton>
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          </Section>

          <Section title="Action Log">
            <div className="space-y-2">
              {log.map((entry, index) => (
                <div
                  key={`${entry}-${index}`}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700"
                >
                  {entry}
                </div>
              ))}
            </div>
          </Section>
        </div>

        <div className="mb-6 grid gap-4 xl:grid-cols-2">
          <Section title="Airport Availability">
            <div className="grid gap-2 sm:grid-cols-2">
              {PANAMAI_DATA.airports.map((airport) => (
                <AirportRow
                  key={airport.city}
                  airport={airport}
                  taken={!!takenAirports[airport.city]}
                  onToggle={() => toggleAirport(airport.city)}
                />
              ))}
            </div>
          </Section>

          <Section title="Route Availability">
            <div className="space-y-4">
              {Object.entries(PANAMAI_DATA.routes).map(([plane, routes]) => (
                <div key={plane}>
                  <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-600">
                    {formatPlaneName(plane)}
                  </h3>
                  <div className="grid gap-2">
                    {routes.map((route) => (
                      <RouteRow
                        key={routeKey(route)}
                        route={route}
                        taken={!!takenRoutes[routeKey(route)]}
                        onToggle={() => toggleRoute(route)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-lg">
          <h2
            className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-200 cursor-pointer select-none"
            onClick={toggleGameplayReference}
          >
            Gameplay Reference
            <span
              className={`inline-block origin-center transform transition-transform duration-500 ease-in-out ${
                GameplayReferenceOpen ? "rotate-90" : "rotate-0"
              }`}
            >
              ▸
            </span>
          </h2>

          <div
            className={`overflow-hidden transition-all duration-500 ease-in-out ${
              GameplayReferenceOpen
                ? "max-h-[2000px] opacity-100"
                : "max-h-0 opacity-0"
            }`}
          >
            <div className="space-y-4">
              {PANAMAI_DATA.referencePhases.map((phase) => {
                const isOpen = openAiRules[phase.id] || false;

                return (
                  <div
                    key={phase.id}
                    className="rounded-xl border border-slate-700 bg-slate-800 p-4"
                  >
                    <h3 className="text-lg font-semibold text-slate-400">
                      {phase.id}. {phase.title}
                    </h3>

                    <p className="mt-2 text-slate-200">{phase.description}</p>

                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => toggleAiRules(phase.id)}
                        className="rounded-md border border-green-500 px-3 py-1 text-sm font-semibold text-green-400 transition hover:bg-green-500/10"
                      >
                        {isOpen
                          ? `Hide AI Rules`
                          : `Show AI Rules`}
                      </button>

                      <div
                        className={`overflow-hidden transition-all duration-500 ease-in-out ${
                          isOpen
                            ? "mt-3 max-h-96 opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-green-300">
                          {phase.aiRules.map((rule, index) => (
                            <li key={index}>{rule}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

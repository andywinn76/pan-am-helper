import { useMemo, useState } from "react";
import { PANAMAI_DATA } from "./data/panAmAi/data.js";
import {
  findNextAvailableAirport,
  findNextAvailableRoute,
  formatPlaneName,
  getAirportStartIndex,
  getEngineerLetter,
  getKeepForRound,
  getRequiredDiceForPlane,
  getRouteStartIndex,
  rollDie,
  rollTwoDice,
  routeKey,
  shiftLeftIfBlocked,
} from "./utils/panAmAi";
import SmallButton from "./components/SmallButton.jsx";

const PHASES = ["event", "engineer", "resolution", "panam"];

const PHASE_LABELS = {
  event: "Event Phase",
  engineer: "Engineer Phase",
  resolution: "Resolution Phase",
  panam: "Pan Am Phase",
};

const B_POSITION_LABELS = {
  1: "Top Left",
  2: "Top Right",
  3: "Bottom Left",
  4: "Bottom Right",
};

const EMPTY_ENGINEER_SECTIONS = {
  A: false,
  B: false,
  C: false,
  D: false,
  E: false,
};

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

function StatusCard({ title, body, accent = "slate" }) {
  const accentClasses = {
    slate: "border-slate-200 bg-slate-50 text-slate-800",
    green: "border-green-200 bg-green-50 text-green-900",
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    blue: "border-blue-200 bg-blue-50 text-blue-900",
  };

  return (
    <div
      className={`rounded-2xl border px-4 py-4 ${accentClasses[accent] || accentClasses.slate}`}
    >
      <div className="text-sm font-semibold uppercase tracking-wide opacity-80">
        {title}
      </div>
      <div className="mt-2 text-base font-medium leading-relaxed">{body}</div>
    </div>
  );
}

function ChipButton({ active = false, disabled = false, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full border px-3 py-1.5 text-sm transition ${
        disabled
          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
          : active
            ? "border-slate-900 bg-slate-900 text-white"
            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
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

function getPreviousPhaseState(round, phase) {
  const currentIndex = PHASES.indexOf(phase);

  if (round === 1 && currentIndex === 0) {
    return { round: 1, phase: "event" };
  }

  if (currentIndex > 0) {
    return { round, phase: PHASES[currentIndex - 1] };
  }

  return { round: round - 1, phase: "panam" };
}

function getNextPhaseState(round, phase) {
  const currentIndex = PHASES.indexOf(phase);

  if (round === 7 && currentIndex === PHASES.length - 1) {
    return { round: 7, phase: "panam" };
  }

  if (currentIndex < PHASES.length - 1) {
    return { round, phase: PHASES[currentIndex + 1] };
  }

  return { round: round + 1, phase: "event" };
}

function getRoundRouteLimitLabel(round) {
  return round === 7 ? "Unlimited" : "Max 2";
}

function getPlaneAdviceForRound(round) {
  if (round >= 6) {
    return "AI buys the largest legal plane physically available: Jet, then Cruiser, then Clipper, then Trimotor.";
  }

  if (round >= 3) {
    return "AI buys the largest legal plane physically available: Cruiser, then Clipper, then Trimotor.";
  }

  return "AI buys the largest legal plane physically available: Clipper, then Trimotor.";
}

export default function App() {
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState("event");

  const [occupiedEngineerSections, setOccupiedEngineerSections] = useState(
    EMPTY_ENGINEER_SECTIONS,
  );

  const [takenAirports, setTakenAirports] = useState({});
  const [takenRoutes, setTakenRoutes] = useState({});

  const [panAmRouteBuysByRound, setPanAmRouteBuysByRound] = useState({
    1: "",
    2: "",
    3: "",
    4: "",
    5: "",
    6: "",
    7: "",
  });

  const [phaseOutput, setPhaseOutput] = useState(null);

  const [pendingAirport, setPendingAirport] = useState(null);
  const [pendingRoute, setPendingRoute] = useState(null);

  const [gameplayReferenceOpen, setGameplayReferenceOpen] = useState(false);
  const [boardToolsOpen, setBoardToolsOpen] = useState(false);
  const [openAiRules, setOpenAiRules] = useState({});

  const keepAmount = useMemo(
    () => getKeepForRound(PANAMAI_DATA.keepByRound, round),
    [round],
  );

  const isPrevDisabled = round === 1 && phase === "event";
  const isNextDisabled = round === 7 && phase === "panam";

  function toggleAiRules(phaseId) {
    setOpenAiRules((prev) => ({
      ...prev,
      [phaseId]: !prev[phaseId],
    }));
  }

  function clearTemporaryPhaseState() {
    setPhaseOutput(null);
    setPendingAirport(null);
    setPendingRoute(null);
  }

  function handlePrevPhase() {
    if (isPrevDisabled) return;

    const previous = getPreviousPhaseState(round, phase);
    const roundChanged = previous.round !== round;

    setRound(previous.round);
    setPhase(previous.phase);
    clearTemporaryPhaseState();

    if (roundChanged) {
      setOccupiedEngineerSections(EMPTY_ENGINEER_SECTIONS);
    }
  }

  function handleNextPhase() {
    if (isNextDisabled) return;

    const next = getNextPhaseState(round, phase);
    const roundChanged = next.round !== round;

    setRound(next.round);
    setPhase(next.phase);
    clearTemporaryPhaseState();

    if (roundChanged) {
      setOccupiedEngineerSections(EMPTY_ENGINEER_SECTIONS);
    }
  }

    function getWrappedOpenEngineerSection(startLetter, occupiedMap) {
    const letters = ["A", "B", "C", "D", "E"];
    const startIndex = letters.indexOf(startLetter);

    if (startIndex === -1) return null;

    const checkOrder = [
      ...letters.slice(0, startIndex + 1).reverse(), // start, then move left
      ...letters.slice(startIndex + 1).reverse(), // wrap around from right side back leftward
    ];

    for (const letter of checkOrder) {
      if (!occupiedMap[letter]) {
        return letter;
      }
    }

    return null;
  }

  function handleEngineerTurn() {
    const result = rollTwoDice();
    const matrixLetter = getEngineerLetter(
      PANAMAI_DATA.engineerMatrix,
      round,
      result.total,
    );

    if (!matrixLetter) {
      setPhaseOutput({
        title: "Engineer Instruction",
        body: "No engineer result was found for this round.",
        accent: "amber",
      });
      return;
    }

    const slot = getWrappedOpenEngineerSection(
      matrixLetter,
      occupiedEngineerSections,
    );

    if (!slot) {
      setPhaseOutput({
        title: "Engineer Instruction",
        body: `Matrix rolled ${result.total} → ${matrixLetter}, but all engineer sections are already taken for this round.`,
        accent: "amber",
      });
      return;
    }

    setOccupiedEngineerSections((prev) => ({
      ...prev,
      [slot]: true,
    }));

    if (slot === "B") {
      const bRoll = rollDie(4);
      const bPosition = B_POSITION_LABELS[bRoll];

      setPhaseOutput({
        title: "Engineer Instruction",
        body:
          slot === matrixLetter
            ? `Matrix rolled ${result.total} → ${matrixLetter}. Place AI engineer in Section B on the ${bPosition} destination card bidding track.`
            : `Matrix rolled ${result.total} → ${matrixLetter}, but it was taken. Wrap left and place AI engineer in Section B on the ${bPosition} destination card bidding track.`,
        accent: "green",
      });
      return;
    }

    if (slot === "C") {
      setPhaseOutput({
        title: "Engineer Instruction",
        body:
          slot === matrixLetter
            ? `Matrix rolled ${result.total} → ${matrixLetter}. Place AI engineer in Section C. AI takes the largest legal plane physically available.`
            : `Matrix rolled ${result.total} → ${matrixLetter}, but it was taken. Wrap left and place AI engineer in Section C. AI takes the largest legal plane physically available.`,
        accent: "green",
      });
      return;
    }

    setPhaseOutput({
      title: "Engineer Instruction",
      body:
        slot === matrixLetter
          ? `Matrix rolled ${result.total} → ${matrixLetter}. Place AI engineer in Section ${slot}.`
          : `Matrix rolled ${result.total} → ${matrixLetter}, but it was taken. Wrap left and place AI engineer in Section ${slot}.`,
      accent: "green",
    });
  }

  function handleResolveA() {
    const result = rollTwoDice();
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
      setPendingAirport(null);
      setPhaseOutput({
        title: "Resolution A",
        body: "No airports are currently available in tracked state.",
        accent: "amber",
      });
      return;
    }

    const currentIndex = PANAMAI_DATA.airports.findIndex(
      (airport) => airport.city === found.result.city,
    );

    setPendingAirport({
      airport: found.result,
      roll: result.total,
      currentIndex,
    });

    setPhaseOutput({
      title: "Resolution A",
      body: `Suggested airport: ${found.result.city}. Check the board and choose Available or Taken.`,
      accent: "blue",
    });
  }

  function handleAirportAvailable() {
    if (!pendingAirport) return;

    const { airport } = pendingAirport;

    setTakenAirports((prev) => ({
      ...prev,
      [airport.city]: true,
    }));

    setPhaseOutput({
      title: "Resolution A",
      body: `Place the AI airport in ${airport.city}. It has now been marked as taken in the app.`,
      accent: "green",
    });

    setPendingAirport(null);
  }

  function handleAirportTaken() {
    if (!pendingAirport) return;

    const { airport, currentIndex } = pendingAirport;

    const nextTakenAirports = {
      ...takenAirports,
      [airport.city]: true,
    };

    setTakenAirports(nextTakenAirports);

    const nextStartIndex =
      (currentIndex + 1) % Math.max(1, PANAMAI_DATA.airports.length);

    const found = findNextAvailableAirport(
      PANAMAI_DATA.airports,
      nextTakenAirports,
      nextStartIndex,
    );

    if (!found.result) {
      setPendingAirport(null);
      setPhaseOutput({
        title: "Resolution A",
        body: "That airport was marked taken, and no other airports are currently available in tracked state.",
        accent: "amber",
      });
      return;
    }

    const newIndex = PANAMAI_DATA.airports.findIndex(
      (entry) => entry.city === found.result.city,
    );

    setPendingAirport({
      airport: found.result,
      roll: pendingAirport.roll,
      currentIndex: newIndex,
    });

    setPhaseOutput({
      title: "Resolution A",
      body: `That airport was marked taken. Next suggested airport: ${found.result.city}.`,
      accent: "blue",
    });
  }

  function handleResolveB() {
    setPendingAirport(null);
    setPendingRoute(null);

    setPhaseOutput({
      title: "Resolution B",
      body: "Resolve one AI engineer in Section B based on its board position. Discard the destination card and take 0, 2, 4, or 6 money as appropriate.",
      accent: "slate",
    });
  }

  function handleResolveC() {
    setPendingAirport(null);
    setPendingRoute(null);

    setPhaseOutput({
      title: "Resolution C",
      body: getPlaneAdviceForRound(round),
      accent: "slate",
    });
  }

  function handleResolveD(plane) {
    const diceNeeded = getRequiredDiceForPlane(plane);

    const roll = diceNeeded === 1 ? rollDie(6) : rollTwoDice().total;

    const routes = PANAMAI_DATA.routes[plane];
    const startIndex = getRouteStartIndex(routes, roll);
    const found = findNextAvailableRoute(routes, takenRoutes, startIndex);

    if (!found.result) {
      setPendingRoute(null);
      setPhaseOutput({
        title: "Resolution D",
        body: `No ${formatPlaneName(plane)} routes are currently available in tracked state.`,
        accent: "amber",
      });
      return;
    }

    const currentIndex = routes.findIndex(
      (route) => routeKey(route) === routeKey(found.result),
    );

    setPendingRoute({
      plane,
      roll,
      route: found.result,
      currentIndex,
    });

    setPhaseOutput({
      title: "Resolution D",
      body: `Suggested ${formatPlaneName(plane)} route: ${found.result.from} → ${found.result.to}. Check the board and choose Available or Taken.`,
      accent: "blue",
    });
  }

  function handleRouteAvailable() {
    if (!pendingRoute) return;

    const { route, plane } = pendingRoute;
    const key = routeKey(route);

    setTakenRoutes((prev) => ({
      ...prev,
      [key]: true,
    }));

    setPhaseOutput({
      title: "Resolution D",
      body: `Place the ${formatPlaneName(plane)} on ${route.from} → ${route.to}. That route has now been marked as taken in the app.`,
      accent: "green",
    });

    setPendingRoute(null);
  }

  function handleRouteTaken() {
    if (!pendingRoute) return;

    const { plane, route, currentIndex } = pendingRoute;
    const key = routeKey(route);

    const nextTakenRoutes = {
      ...takenRoutes,
      [key]: true,
    };

    setTakenRoutes(nextTakenRoutes);

    const routes = PANAMAI_DATA.routes[plane];
    const nextStartIndex = (currentIndex + 1) % Math.max(1, routes.length);

    const found = findNextAvailableRoute(
      routes,
      nextTakenRoutes,
      nextStartIndex,
    );

    if (!found.result) {
      setPendingRoute(null);
      setPhaseOutput({
        title: "Resolution D",
        body: `That route was marked taken, and no other ${formatPlaneName(plane)} routes are currently available in tracked state.`,
        accent: "amber",
      });
      return;
    }

    const newIndex = routes.findIndex(
      (entry) => routeKey(entry) === routeKey(found.result),
    );

    setPendingRoute({
      plane,
      roll: pendingRoute.roll,
      route: found.result,
      currentIndex: newIndex,
    });

    setPhaseOutput({
      title: "Resolution D",
      body: `That route was marked taken. Next suggested ${formatPlaneName(plane)} route: ${found.result.from} → ${found.result.to}.`,
      accent: "blue",
    });
  }

  function handleResolveE() {
    setPendingAirport(null);
    setPendingRoute(null);

    setPhaseOutput({
      title: "Resolution E",
      body: "Draw 1 Directive card for AI.",
      accent: "slate",
    });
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

  function clearTrackedAirports() {
    setTakenAirports({});
    setPendingAirport(null);

    if (phase === "resolution") {
      setPhaseOutput({
        title: "Board Tracking",
        body: "Tracked airports were cleared.",
        accent: "slate",
      });
    }
  }

  function clearTrackedRoutes() {
    setTakenRoutes({});
    setPendingRoute(null);

    if (phase === "resolution") {
      setPhaseOutput({
        title: "Board Tracking",
        body: "Tracked routes were cleared.",
        accent: "slate",
      });
    }
  }

  function resetCurrentRoundEngineerPhase() {
    setOccupiedEngineerSections(EMPTY_ENGINEER_SECTIONS);

    if (phase === "engineer") {
      setPhaseOutput({
        title: "Engineer Instruction",
        body: "Current round engineer-section occupancy was reset.",
        accent: "slate",
      });
    }
  }

  function handleResetGameTracking() {
    setOccupiedEngineerSections(EMPTY_ENGINEER_SECTIONS);
    setTakenAirports({});
    setTakenRoutes({});
    clearTemporaryPhaseState();
    setPhaseOutput({
      title: "Tracking Reset",
      body: "Tracked engineer occupancy, airports, and routes were reset.",
      accent: "slate",
    });
  }

  function renderPhasePanel() {
    if (phase === "event") {
      return (
        <Section title="Round Event">
          <div className="space-y-4">
            <StatusCard
              title="What to do"
              body={`Draw and resolve Round ${round} Event Card.`}
              accent="slate"
            />
          </div>
        </Section>
      );
    }

    if (phase === "engineer") {
      return (
        <Section
          title="AI Engineer Turn"
          right={
            <SmallButton
              onClick={resetCurrentRoundEngineerPhase}
              variant="secondary"
            >
              Reset Engineer Round
            </SmallButton>
          }
        >
          <div className="space-y-4">
            <StatusCard
              title="How it works"
              body="Click once to roll hidden 2d6 on the engineer matrix. If the selected section is already taken by another AI engineer this round, the app shifts left to the next open section."
              accent="slate"
            />

            <div className="flex flex-wrap gap-2">
              <SmallButton onClick={handleEngineerTurn}>
                Click for AI Turn
              </SmallButton>
            </div>

            <div>
              <div className="mb-2 text-sm font-medium text-slate-700">
                Current round matrix occupancy
              </div>
              <div className="flex flex-wrap gap-2">
                {["A", "B", "C", "D", "E"].map((letter) => (
                  <ChipButton
                    key={letter}
                    active={occupiedEngineerSections[letter]}
                    onClick={() =>
                      setOccupiedEngineerSections((prev) => ({
                        ...prev,
                        [letter]: !prev[letter],
                      }))
                    }
                  >
                    {letter}{" "}
                    {occupiedEngineerSections[letter] ? "Taken" : "Open"}
                  </ChipButton>
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-500">
                Use these only to correct the current round if needed.
              </p>
            </div>
          </div>
        </Section>
      );
    }

    if (phase === "resolution") {
      return (
        <Section
          title="Resolve AI Sections"
          right={
            <div className="text-sm font-medium text-slate-600">
              {getRoundRouteLimitLabel(round)} this round
            </div>
          }
        >
          <div className="space-y-5">
            <StatusCard
              title="Order"
              body="Resolve AI sections in order: A, B, C, D, E. Click the section you are resolving for a single AI action."
              accent="slate"
            />

            <div>
              <div className="mb-2 text-sm font-medium text-slate-700">
                Sections
              </div>
              <div className="flex flex-wrap gap-2">
                <SmallButton onClick={handleResolveA}>A</SmallButton>
                <SmallButton onClick={handleResolveB} variant="secondary">
                  B
                </SmallButton>
                <SmallButton onClick={handleResolveC} variant="secondary">
                  C
                </SmallButton>
                <SmallButton onClick={handleResolveE} variant="secondary">
                  E
                </SmallButton>
              </div>
            </div>

            <div>
              <div className="mb-2 text-sm font-medium text-slate-700">
                Section D: choose plane type
              </div>
              <div className="flex flex-wrap gap-2">
                <SmallButton onClick={() => handleResolveD("trimotor")}>
                  Trimotor
                </SmallButton>
                <SmallButton
                  onClick={() => handleResolveD("clipper")}
                  variant="secondary"
                >
                  Clipper
                </SmallButton>
                <SmallButton
                  onClick={() => handleResolveD("cruiser")}
                  variant="secondary"
                  disabled={round < 3}
                >
                  Cruiser
                </SmallButton>
                <SmallButton
                  onClick={() => handleResolveD("jet")}
                  variant="secondary"
                  disabled={round < 6}
                >
                  Jet
                </SmallButton>
              </div>
              <p className="mt-2 text-sm text-slate-500">
                Cruiser is disabled before round 3. Jet is disabled before round
                6.
              </p>
            </div>

            {pendingAirport && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <div className="text-sm font-semibold uppercase tracking-wide text-blue-800">
                  Airport Check
                </div>
                <div className="mt-2 text-blue-950">
                  {pendingAirport.airport.city}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SmallButton onClick={handleAirportAvailable}>
                    Available
                  </SmallButton>
                  <SmallButton onClick={handleAirportTaken} variant="secondary">
                    Taken
                  </SmallButton>
                </div>
              </div>
            )}

            {pendingRoute && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <div className="text-sm font-semibold uppercase tracking-wide text-blue-800">
                  Route Check
                </div>
                <div className="mt-2 text-blue-950">
                  {pendingRoute.route.from} → {pendingRoute.route.to}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SmallButton onClick={handleRouteAvailable}>
                    Available
                  </SmallButton>
                  <SmallButton onClick={handleRouteTaken} variant="secondary">
                    Taken
                  </SmallButton>
                </div>
              </div>
            )}
          </div>
        </Section>
      );
    }

    return (
      <Section title="Pan Am Turn">
        <div className="space-y-4">
          <StatusCard
            title="What to do"
            body="Take the Pan Am turn as normal. Pan Am expands, income is taken, and stock is purchased."
            accent="slate"
          />

          <StatusCard
            title="Pan Am route buys"
            body={
              panAmRouteBuysByRound[round] === ""
                ? "No value entered yet for this round."
                : `Pan Am buys ${panAmRouteBuysByRound[round]} route(s) this round.`
            }
            accent="blue"
          />

          <StatusCard
            title="AI stock reminder"
            body={`AI keeps ${keepAmount} money, then buys as much stock as possible with the rest.`}
            accent="green"
          />
        </div>
      </Section>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <header className="mb-6 rounded-3xl bg-slate-900 px-5 py-5 text-white shadow-lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold">Pan Am Solo AI Helper</h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-300">
                Guided round-and-phase helper for the solo AI flow.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <SmallButton
                onClick={handlePrevPhase}
                variant="secondary"
                disabled={isPrevDisabled}
              >
                Prev Phase
              </SmallButton>
              <SmallButton
                onClick={handleNextPhase}
                variant="secondary"
                disabled={isNextDisabled}
              >
                Next Phase
              </SmallButton>
              <SmallButton
                onClick={handleResetGameTracking}
                variant="secondary"
              >
                Reset Tracking
              </SmallButton>
            </div>
          </div>
        </header>

        <div className="mb-6 grid gap-4 lg:grid-cols-[220px_1fr]">
          <Section title="Round">
            <div className="text-4xl font-bold">{round}</div>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Pan Am route buys this round: 1 (placeholder...needs values when available)
              </label>
              
            </div>
          </Section>

          <Section title="Current Phase">
            <div className="text-3xl font-bold">{PHASE_LABELS[phase]}</div>
          </Section>
        </div>

        <div className="mb-6">{renderPhasePanel()}</div>

        {phaseOutput && (
          <div className="mb-6">
            <StatusCard
              title={phaseOutput.title}
              body={phaseOutput.body}
              accent={phaseOutput.accent}
            />
          </div>
        )}

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <button
            type="button"
            onClick={() => setBoardToolsOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              Board Tracking Tools
            </h2>
            <span
              className={`inline-block transform text-slate-500 transition-transform duration-300 ${
                boardToolsOpen ? "rotate-90" : "rotate-0"
              }`}
            >
              ▸
            </span>
          </button>

          <div
            className={`overflow-hidden transition-all duration-500 ease-in-out ${
              boardToolsOpen
                ? "mt-4 max-h-[2000px] opacity-100"
                : "max-h-0 opacity-0"
            }`}
          >
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                <SmallButton onClick={clearTrackedAirports} variant="secondary">
                  Clear Tracked Airports
                </SmallButton>
                <SmallButton onClick={clearTrackedRoutes} variant="secondary">
                  Clear Tracked Routes
                </SmallButton>
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                <div>
                  <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600">
                    Airports
                  </h3>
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
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600">
                    Routes
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(PANAMAI_DATA.routes).map(
                      ([plane, routes]) => (
                        <div key={plane}>
                          <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                            {formatPlaneName(plane)}
                          </h4>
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
                      ),
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-lg">
          <button
            type="button"
            onClick={() => setGameplayReferenceOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <h2 className="text-xl font-bold text-slate-200">
              Gameplay Reference
            </h2>
            <span
              className={`inline-block transform text-slate-300 transition-transform duration-300 ${
                gameplayReferenceOpen ? "rotate-90" : "rotate-0"
              }`}
            >
              ▸
            </span>
          </button>

          <div
            className={`overflow-hidden transition-all duration-500 ease-in-out ${
              gameplayReferenceOpen
                ? "mt-4 max-h-[2000px] opacity-100"
                : "max-h-0 opacity-0"
            }`}
          >
            <div className="space-y-4">
              {PANAMAI_DATA.referencePhases.map((phaseRef) => {
                const isOpen = openAiRules[phaseRef.id] || false;

                return (
                  <div
                    key={phaseRef.id}
                    className="rounded-xl border border-slate-700 bg-slate-800 p-4"
                  >
                    <h3 className="text-lg font-semibold text-slate-300">
                      {phaseRef.id}. {phaseRef.title}
                    </h3>

                    <p className="mt-2 text-slate-200">
                      {phaseRef.description}
                    </p>

                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => toggleAiRules(phaseRef.id)}
                        className="rounded-md border border-green-500 px-3 py-1 text-sm font-semibold text-green-400 transition hover:bg-green-500/10"
                      >
                        {isOpen ? "Hide AI Rules" : "Show AI Rules"}
                      </button>

                      <div
                        className={`overflow-hidden transition-all duration-500 ease-in-out ${
                          isOpen
                            ? "mt-3 max-h-96 opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-green-300">
                          {phaseRef.aiRules.map((rule, index) => (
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

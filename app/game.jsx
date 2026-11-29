"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Backpack,
  BookOpen,
  BookOpenText,
  ChevronRight,
  CircleHelp,
  Compass,
  DoorOpen,
  Feather,
  Flame,
  Focus,
  Maximize,
  Minimize,
  Moon,
  ScrollText,
  Sparkles,
  Star,
  WandSparkles,
  X,
} from "lucide-react";
import { starter } from "../lib/world";
import {
  accessible,
  directions,
  distance,
  entities,
  facing,
  folk,
  newRun,
  objective,
  rewards,
  rooms,
  route,
  scholars,
} from "../lib/academy";
import { encounter } from "../lib/encounters";
import { Modal, ImportPaper } from "./expedition-ui";
import { Binding, Journal, Satchel, Source, Workbench } from "./academy-panels";
const key = "paperbound.moonveil.v1";
const sprite = (id, face = "front") => "/academy/" + id + "-" + face + ".png";
const icons = {
  door: DoorOpen,
  book: BookOpen,
  spark: Sparkles,
  gear: Focus,
  star: Star,
};
const keyboard = {
  ArrowUp: "up",
  w: "up",
  ArrowDown: "down",
  s: "down",
  ArrowLeft: "left",
  a: "left",
  ArrowRight: "right",
  d: "right",
};
const locate = (x, y) => ({
  left: ((x + 0.5) / 32) * 100 + "%",
  top: ((y + 0.8) / 16) * 100 + "%",
});
function loadAdventure() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || "null");
    if (
      stored?.paper?.chapters?.length === 5 &&
      rooms[stored.room] &&
      Array.isArray(stored.pos) &&
      Array.isArray(stored.items)
    )
      return stored;
    const legacy = JSON.parse(
      sessionStorage.getItem("paperbound.expedition.v1") || "null",
    );
    if (legacy?.paper?.chapters?.length === 5)
      return {
        ...newRun(legacy.paper.mode === "authored" ? starter : legacy.paper),
        legacyNotes: legacy.notes || [],
      };
  } catch {}
  return newRun(starter);
}
export default function AcademyGame({ aiAvailable }) {
  const [g, setG] = useState(() => newRun(starter)),
    [ready, setReady] = useState(false),
    [modal, setModal] = useState(""),
    [speech, speak] = useState(null),
    [moving, walk] = useState(false),
    [notice, say] = useState(""),
    [expanded, expand] = useState(false);
  const latest = useRef(g),
    timer = useRef(null),
    scroll = useRef(null),
    lastMove = useRef(0);
  latest.current = g;
  const residents = entities(g),
    quest = objective(g),
    location = rooms[g.room];
  const nearest = residents
    .filter((e) => distance(g.pos, e) <= 1)
    .sort((a, b) => Number(b.id === quest[2]) - Number(a.id === quest[2]))[0];
  useEffect(() => {
    setG(loadAdventure());
    setReady(true);
    return () => clearInterval(timer.current);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        sessionStorage.setItem(key, JSON.stringify(g));
      } catch {
        say("Progress can be kept only while this page is open.");
      }
  }, [ready, g]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => say(""), 3900);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    const s = scroll.current;
    if (s && s.scrollWidth > s.clientWidth)
      s.scrollLeft =
        ((g.pos[0] + 0.5) / 32) * s.scrollWidth - s.clientWidth / 2;
  }, [g.pos, g.room, expanded]);
  function stop() {
    clearInterval(timer.current);
    timer.current = null;
    walk(false);
  }
  function open(panel) {
    stop();
    setModal(panel);
  }
  function startEncounter(e) {
    stop();
    const live = latest.current;
    speak(encounter(live, e));
    if (e.npc) setG((v) => rewards(v, { met: e.id }));
  }
  function go(goal, entity) {
    if (modal) return;
    stop();
    const live = latest.current,
      path = route(live, goal, !!entity);
    if (!path) {
      say("Stonework blocks the way. Follow the paved floor.");
      return;
    }
    speak(null);
    if (!path.length) {
      if (entity) startEncounter(entity);
      return;
    }
    let step = 0;
    walk(true);
    timer.current = setInterval(() => {
      const next = path[step++];
      setG((prev) => ({ ...prev, face: facing(prev.pos, next), pos: next }));
      if (step === path.length) {
        stop();
        if (entity) startEncounter(entity);
      }
    }, 90);
  }
  function move(dir) {
    stop();
    speak(null);
    const [dx, dy] = directions[dir];
    setG((prev) => {
      const next = [prev.pos[0] + dx, prev.pos[1] + dy];
      return {
        ...prev,
        face: facing(prev.pos, next),
        pos: accessible(prev, ...next) ? next : prev.pos,
      };
    });
  }
  function act(a) {
    if (!a) {
      speak(null);
      return;
    }
    if (a.reward) {
      setG((v) => rewards(v, a.reward));
      say(
        a.reward.item
          ? "Acquired · " + a.reward.item
          : a.reward.charm
            ? "A companion star joins you."
            : "Manuscript leaf recovered",
      );
    } else if (a.room) {
      stop();
      setG((v) => ({ ...v, room: a.room, pos: a.spawn, face: "front" }));
      say(rooms[a.room].name);
    } else if (a.puzzle) open("bench");
    else if (a.bind) open("bind");
    speak(null);
  }
  function interact() {
    if (speech) {
      act(speech.actions[0]);
      return;
    }
    if (nearest) startEncounter(nearest);
    else say("Walk beside a scholar or glowing object, then interact.");
  }
  useEffect(() => {
    function onKey(e) {
      if (
        modal ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
      )
        return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (keyboard[k]) {
        e.preventDefault();
        if (!e.repeat || performance.now() - lastMove.current > 95) {
          lastMove.current = performance.now();
          move(keyboard[k]);
        }
      } else if (k === "e") {
        e.preventDefault();
        if (!e.repeat) interact();
      } else if (k === "j") open("journal");
      else if (k === "i") open("satchel");
      else if (k === "Escape") {
        stop();
        speak(null);
        expand(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  function floorClick(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    go([
      Math.floor(((e.clientX - rect.left) * 32) / rect.width),
      Math.floor(((e.clientY - rect.top) * 16) / rect.height),
    ]);
  }
  const onQuest = residents.find((e) => e.id === quest[2]);
  const guide =
    speech?.speaker ||
    (!speech
      ? g.room === "court"
        ? "elowen"
        : g.room === "archive"
          ? "bram"
          : "senna"
      : null);
  const pageCount = g.leaves.length,
    level =
      1 +
      Number(pageCount >= 1) +
      Number(g.items.includes("Star lens")) +
      Number(g.bound);
  return (
    <div className="academy-app">
      <header className="mast">
        <div className="mast-inner">
          <div className="wordmark">
            <span className="brand-icon">
              <BookOpen size={22} />
              <i>✦</i>
            </span>
            Paperbound
          </div>
          <nav aria-label="Game menu">
            <button
              className={!modal ? "selected" : ""}
              onClick={() => {
                setModal("");
                speak(null);
              }}
            >
              <Compass size={16} />
              Academy
            </button>
            <button onClick={() => open("journal")}>
              <ScrollText size={16} />
              Journal
            </button>
            <button onClick={() => open("satchel")}>
              <Backpack size={17} />
              Satchel
            </button>
          </nav>
          <button className="import-action" onClick={() => open("import")}>
            <BookOpenText size={16} /> <span>Import paper</span>
          </button>
        </div>
      </header>
      <main className={expanded ? "game-shell expanded" : "game-shell"}>
        <div className="scene-heading">
          <div>
            <div className="chapter-mark">
              <span>✧</span> THE UNBOUND MANUSCRIPT
            </div>
            <h1>Moonveil Academy</h1>
          </div>
          <div className="rank">
            <span className="rank-gem">✧</span>
            <div>
              <small>APPRENTICE</small>
              <b>Level {String(level).padStart(2, "0")}</b>
            </div>
          </div>
        </div>
        <section className="machine" aria-label="Academy game world">
          <div className="scene-bar">
            <span>
              <Moon size={15} /> {location.name}
            </span>
            <span className="atmos">
              <i /> {location.ambience}
            </span>
          </div>
          <div className="world-window">
            <div className="world-scroll" ref={scroll}>
              <div className="playfield" onClick={floorClick}>
                <img
                  className="background"
                  src={"/academy/" + g.room + ".png"}
                  alt={location.name + " at night"}
                />
                <div className="motes" aria-hidden="true">
                  {Array.from({ length: 16 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        left: ((i * 19 + 5) % 97) + "%",
                        top: ((i * 29 + 33) % 85) + "%",
                        animationDelay: (i % 5) * -0.8 + "s",
                      }}
                    />
                  ))}
                </div>
                {residents.map((e) => {
                  const Icon = icons[e.icon];
                  return (
                    <button
                      key={e.id}
                      aria-label={"Approach " + e.name}
                      style={{ ...locate(e.x, e.y), zIndex: 2 + e.y }}
                      className={
                        "actor " +
                        (e.npc ? "npc" : "prop") +
                        (e.id === quest[2] ? " tracked" : "")
                      }
                      onClick={(ev) => {
                        ev.stopPropagation();
                        go([e.x, e.y], e);
                      }}
                    >
                      {e.npc ? (
                        <img src={sprite(e.id)} alt="" />
                      ) : (
                        <span className="prop-glyph">
                          <Icon size={13} />
                        </span>
                      )}
                      {e.id === quest[2] && <b className="quest-mark">!</b>}
                      <span className="nameplate">{e.name}</span>
                    </button>
                  );
                })}
                <div
                  aria-label="Apprentice"
                  className={"avatar " + (moving ? "walking" : "")}
                  style={{ ...locate(...g.pos), zIndex: g.pos[1] + 3 }}
                >
                  <img alt="" src={sprite("apprentice", g.face)} />
                  <span className="player-tip" />{" "}
                  {g.charms.map((id, i) => (
                    <i
                      className="familiar"
                      key={id}
                      style={{
                        left: 100 + i * 20 + "%",
                        top: 25 + i * 15 + "%",
                      }}
                    >
                      ✦
                    </i>
                  ))}
                </div>
              </div>
            </div>
            <button
              className="cinema"
              onClick={() => expand(!expanded)}
              aria-label={expanded ? "Exit expanded view" : "Expand game view"}
            >
              {expanded ? <Minimize size={15} /> : <Maximize size={15} />}
            </button>
            {notice && (
              <div className="toast" role="status">
                {notice}
              </div>
            )}
          </div>
          <div className="controls">
            <div className="keys">
              <span>
                <kbd>W</kbd>
                <kbd>A</kbd>
                <kbd>S</kbd>
                <kbd>D</kbd> Move
              </span>
              <button onClick={interact}>
                <kbd>E</kbd> Interact
              </button>
              <button onClick={() => open("journal")}>
                <kbd>J</kbd> Journal
              </button>
            </div>
            <div className="dpad">
              {[
                ["left", ArrowLeft],
                ["up", ArrowUp],
                ["down", ArrowDown],
                ["right", ArrowRight],
              ].map(([d, I]) => (
                <button
                  key={d}
                  aria-label={"Move " + d}
                  onClick={() => move(d)}
                >
                  <I size={14} />
                </button>
              ))}
              <button onClick={interact}>Interact</button>
            </div>
            <button className="help" onClick={() => open("help")}>
              <CircleHelp size={14} /> Controls
            </button>
          </div>
        </section>
        <div className="below-world">
          <section className="chatbox">
            <div className="speaker-art">
              {guide ? (
                <img src={sprite(guide)} alt="" />
              ) : (
                <BookOpen size={32} />
              )}
            </div>
            <div className="chat-copy">
              <small>{guide ? folk[guide].role : "MANUSCRIPT"}</small>
              <h2>{speech?.title || folk[guide].name}</h2>
              <p aria-live="polite">
                {speech?.body ||
                  (g.items.length === 0
                    ? "“Come closer, apprentice. There’s a manuscript missing from the shelves, and the moonwell has begun to glow.”"
                    : g.bound
                      ? "Your manuscript is bound. The academy’s doors are yours to explore."
                      : quest[1])}
              </p>
              {speech?.chapter != null && (
                <Source key={speech.title} chapter={g.paper.chapters[speech.chapter]} revealed={!speech.speaker} />
              )}
              <div className="chat-actions">
                {speech ? (
                  <>
                    {speech.actions.map((a) => (
                      <button
                        className="gold"
                        onClick={() => act(a)}
                        key={a.label}
                      >
                        {a.label}
                        <ChevronRight size={14} />
                      </button>
                    ))}
                    <button className="plain" onClick={() => speak(null)}>
                      Leave
                    </button>
                  </>
                ) : onQuest && !g.bound ? (
                  <button
                    className="plain"
                    onClick={() => go([onQuest.x, onQuest.y], onQuest)}
                  >
                    Approach {onQuest.name} <ArrowRight size={14} />
                  </button>
                ) : null}
              </div>
            </div>
          </section>
          <aside className="quest-panel">
            <small>
              <span>✦</span> {g.bound ? "QUEST COMPLETE" : "TRACKED QUEST"}
            </small>
            <h2>{quest[0]}</h2>
            <p>{quest[1]}</p>
            <div className="leaf-count">
              <div>
                {Array.from({ length: 5 }, (_, i) => (
                  <i key={i} className={i < pageCount ? "lit" : ""} />
                ))}
              </div>
              {pageCount}/5 leaves
            </div>
          </aside>
        </div>
        <footer>
          <button onClick={() => open("paper")}>
            <BookOpen size={15} />
            <span>{g.paper.title}</span>
            <ChevronRight size={13} />
          </button>
          <span>
            <Feather size={13} /> Saved in this tab
          </span>
        </footer>
      </main>
      {modal === "journal" && (
        <Journal g={g} objective={quest} onClose={() => setModal("")} />
      )}
      {modal === "satchel" && <Satchel g={g} onClose={() => setModal("")} />}
      {modal === "bench" && (
        <Workbench
          onClose={() => setModal("")}
          onCraft={() => {
            setG((v) => rewards(v, { item: "Star lens" }));
            setModal("");
            say("Star lens forged · The spire gate is open.");
          }}
        />
      )}
      {modal === "bind" && (
        <Binding
          g={g}
          onClose={() => setModal("")}
          onBind={(note) => {
            setG((v) => ({ ...v, bound: true, note }));
            setModal("journal");
            say("Manuscript restored");
          }}
        />
      )}
      {modal === "import" && (
        <ImportPaper
          hasNotes={g.items.length > 0 || g.leaves.length > 0}
          aiAvailable={aiAvailable}
          onClose={() => setModal("")}
          onImport={(paper) => {
            stop();
            setG(newRun(paper));
            speak(null);
            setModal("");
            say("A new manuscript has arrived at Moonveil.");
          }}
        />
      )}
      {modal === "help" && (
        <Modal title="Academy controls" onClose={() => setModal("")}>
          <p>
            Walk with the arrow keys or WASD. Stand beside a resident, door, or
            enchanted object and press E. You can also tap any walkable tile, or
            tap a character to walk over and speak.
          </p>
          <p>
            Follow the gold exclamation mark for the main quest. Scholars
            wearing other colours have optional stories and companion stars.
            Press J for your journal and I for your satchel.
          </p>
        </Modal>
      )}
      {modal === "paper" && (
        <Modal title="Visiting manuscript" onClose={() => setModal("")}>
          <h3>{g.paper.title}</h3>
          <p>{g.paper.byline}</p>
          <p>
            {3 + (g.paper.specialists?.length || 0)} scholars · 5 lost leaves
          </p>
          {g.paper.url && (
            <a href={g.paper.url} target="_blank" rel="noreferrer">
              Open the original paper ↗
            </a>
          )}
          <button className="primary full" onClick={() => open("import")}>
            Summon another manuscript
          </button>
        </Modal>
      )}
    </div>
  );
}

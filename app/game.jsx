"use client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  ExternalLink,
  Flag,
  Footprints,
  LockKeyhole,
  Map as MapIcon,
  MessageCircle,
  Mountain,
  Plus,
  ScrollText,
  Shield,
  Star,
  UsersRound,
} from "lucide-react";
import { starter, stops } from "../lib/world";
import {
  GuideTalk,
  ImportPaper,
  Lesson,
  Modal,
  Portrait,
} from "./expedition-ui";

const initial = { paper: starter, notes: [], number: 1 };
const storageKey = "paperbound.expedition.v1";
function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <BookOpen size={25} strokeWidth={2.2} />
      <i>✦</i>
    </span>
  );
}
function LevelIcon() {
  return (
    <div className="quest-icon" aria-hidden="true">
      <ScrollText size={29} strokeWidth={1.7} />
    </div>
  );
}
export default function Game({ aiAvailable }) {
  const [game, setGame] = useState(initial),
    [ready, setReady] = useState(false),
    [view, setView] = useState("Map"),
    [modal, setModal] = useState(""),
    [index, setIndex] = useState(0),
    [toast, setToast] = useState("");
  const { paper, notes } = game,
    progress = notes.length,
    current = Math.min(progress, 4),
    complete = progress === 5,
    active = stops[current];
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw);
        if (
          saved.paper?.chapters?.length === 5 &&
          Array.isArray(saved.notes) &&
          saved.notes.length <= 5
        )
          setGame(saved);
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(game));
      } catch {
        setToast(
          "Browser storage is full. Keep this tab open to retain progress.",
        );
      }
    }
  }, [ready, game]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 5500);
    return () => clearTimeout(id);
  }, [toast]);
  function open(kind, i = current) {
    setIndex(i);
    setModal(kind);
  }
  function visit(i) {
    if (i > progress) {
      open("locked", i);
      return;
    }
    open("lesson", i);
  }
  function finish(note) {
    const next = [...notes];
    next[index] = note;
    setGame({ ...game, notes: next });
    setModal("");
    if (index === 4 && progress === 4) {
      setView("Journal");
      setToast("Expedition complete! Your five field notes are ready.");
    } else
      setToast(
        index === progress
          ? "Level cleared! +100 XP · " + stops[index + 1]?.area + " unlocked."
          : "Field note updated.",
      );
  }
  function changeView(next) {
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const nav = [
    ["Map", MapIcon, "World map"],
    ["Journal", BookMarked, "Field journal"],
    ["Guides", UsersRound, "Guidebook"],
  ];
  return (
    <>
      <header className="site-head">
        <div className="head-inner">
          <button className="brand" onClick={() => changeView("Map")}>
            <BrandMark />
            Paperbound<span className="brand-dot">.</span>
          </button>
          <nav aria-label="Main navigation">
            {nav.map(([v, Icon, label]) => (
              <button
                key={v}
                className={view === v ? "active" : ""}
                onClick={() => changeView(v)}
                aria-current={view === v ? "page" : undefined}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="player">
            <span className="xp">
              <Star size={16} fill="currentColor" /> {progress * 100} XP
            </span>
            <span className="player-icon" title="Explorer">
              <Shield size={19} />
            </span>
          </div>
        </div>
      </header>
      <main>
        <div className="page-intro">
          <div>
            <div className="eyebrow intro-kicker">
              <span className="spark">✦</span> RESEARCH ADVENTURES
            </div>
            <h1>
              {view === "Map"
                ? "Expedition map"
                : view === "Journal"
                  ? "Field journal"
                  : "Guidebook"}
            </h1>
            <p>
              {view === "Map"
                ? "Explore a paper, meet your guides, and uncover its core ideas."
                : view === "Journal"
                  ? "Your understanding of the paper, one field note at a time."
                  : "Meet the residents of the Paper Highlands."}
            </p>
          </div>
          <button className="primary new-game" onClick={() => open("import")}>
            <Plus size={17} />
            New expedition
          </button>
        </div>
        <section className="paper-bar" aria-label="Active paper">
          <div className="paper-icon">
            <BookOpen size={24} />
          </div>
          <div className="paper-info">
            <div className="eyebrow">ACTIVE PAPER</div>
            <h2>
              {paper.url ? (
                <a href={paper.url} target="_blank" rel="noreferrer">
                  {paper.title}
                  <ExternalLink size={13} />
                </a>
              ) : (
                paper.title
              )}
            </h2>
            <p>{paper.byline}</p>
          </div>
          <div className="progress">
            <span>
              Expedition progress <b>{progress}/5</b>
            </span>
            <div aria-label={progress + " of 5 levels complete"}>
              {stops.map((_, i) => (
                <i className={i < progress ? "filled" : ""} key={i} />
              ))}
            </div>
          </div>
        </section>
        {view === "Map" ? (
          <>
            <section className="world">
              <header className="world-header">
                <div className="world-name">
                  <span className="world-symbol">
                    <Mountain size={20} />
                  </span>
                  <div>
                    <div className="pixel tiny">
                      WORLD {String(game.number).padStart(2, "0")}
                    </div>
                    <h2>The Paper Highlands</h2>
                  </div>
                </div>
                <div className="map-key">
                  <span>
                    <i />
                    Current
                  </span>
                  <span>
                    <LockKeyhole size={11} />
                    Locked
                  </span>
                </div>
              </header>
              <div className="map-scroll">
                <div
                  className="terrain"
                  role="group"
                  aria-label="Five level expedition map"
                >
                  <img
                    src="/art/highlands.png"
                    alt="A winding woodland trail crosses a river between a cottage, grove, keep, ruins and hilltop castle."
                  />
                  <div className="compass" aria-hidden="true">
                    <small>N</small>
                    <Compass size={26} strokeWidth={1.4} />
                  </div>
                  {stops.map((stop, i) => (
                    <button
                      key={stop.art}
                      className={"resident" + (i === current ? " guiding" : "")}
                      style={{ left: stop.x + 4 + "%", top: stop.y + 2 + "%" }}
                      aria-label={"Speak with " + stop.guide + " at " + stop.area}
                      onClick={() => open("guide", i)}
                    >
                      <span className="bubble" aria-hidden="true">···</span>
                      <img src={"/art/" + stop.art + ".png"} alt="" />
                    </button>
                  ))}
                  {stops.map((s, i) => (
                    <button
                      key={s.area}
                      onClick={() => visit(i)}
                      aria-label={
                        "Level " +
                        (i + 1) +
                        ", " +
                        s.area +
                        ", " +
                        (i < progress
                          ? "completed"
                          : i === progress
                            ? "available"
                            : "locked")
                      }
                      className={
                        "marker " +
                        (i === progress
                          ? "current"
                          : i < progress
                            ? "cleared"
                            : "locked")
                      }
                      style={{ left: s.x + "%", top: s.y + "%" }}
                    >
                      <span className="pin">
                        {i < progress ? (
                          <Check size={12} />
                        ) : i === progress ? (
                          <Flag size={12} fill="currentColor" />
                        ) : (
                          <LockKeyhole size={11} />
                        )}
                      </span>
                      <span className="map-label">{s.area}</span>
                    </button>
                  ))}
                </div>
              </div>
              <footer className="world-foot">
                <span>
                  <Footprints size={14} />
                  {complete
                    ? "Trail complete"
                    : "Level " + (current + 1) + " of 5"}
                </span>
                <span className="world-path">{active.area}</span>
              </footer>
            </section>
            <div className="quest-grid">
              <article className="quest-card">
                <div className="card-kicker">
                  <span className="green-dot" />
                  <span className="eyebrow">
                    {complete ? "EXPEDITION COMPLETE" : "CURRENT QUEST"}
                  </span>
                  <span className="reward">
                    <Star size={12} fill="currentColor" />
                    {complete ? "500" : "+100"} XP
                  </span>
                </div>
                <div className="quest-content">
                  <LevelIcon />
                  <div>
                    <h2>
                      {complete ? "Your paper, in five notes" : active.title}
                    </h2>
                    <p>
                      {complete
                        ? "Revisit what you learned on the trail."
                        : active.note}
                    </p>
                  </div>
                </div>
                <button
                  className="primary quest-cta"
                  onClick={() =>
                    complete ? changeView("Journal") : visit(current)
                  }
                >
                  {complete ? "Open field journal" : "Enter level"}{" "}
                  <ArrowRight size={16} />
                </button>
              </article>
              <article className="guide-card">
                <div className="eyebrow">
                  <MessageCircle size={13} /> YOUR GUIDE
                </div>
                <div className="guide-summary">
                  <Portrait index={current} />
                  <div>
                    <h2>{active.guide}</h2>
                    <p className="role">{active.role}</p>
                    <button className="link-btn" onClick={() => open("guide")}>
                      Talk to {active.guide}
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </>
        ) : view === "Guides" ? (
          <section className="roster">
            {stops.map((s, i) => (
              <button
                key={s.art}
                className="roster-card"
                onClick={() => open("guide", i)}
              >
                <Portrait index={i} />
                <div>
                  <span className="eyebrow">{s.area}</span>
                  <h2>{s.guide}</h2>
                  <p>{s.role}</p>
                </div>
                <ChevronRight size={18} />
              </button>
            ))}
          </section>
        ) : (
          <section className="journal">
            {notes.length === 0 ? (
              <div className="empty">
                <ScrollText size={34} />
                <h2>Your first page awaits</h2>
                <p>
                  Complete a level and write a field note to start your journal.
                </p>
                <button className="primary" onClick={() => visit(0)}>
                  Visit the Trailhead <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              notes.map((note, i) => (
                <article className="entry" key={i}>
                  <div className="eyebrow">
                    LEVEL 0{i + 1} · {stops[i].area}
                  </div>
                  <h2>{stops[i].skill}</h2>
                  <p>{note}</p>
                  <button className="link-btn" onClick={() => visit(i)}>
                    <BookOpen size={15} />
                    Revisit level
                  </button>
                </article>
              ))
            )}
          </section>
        )}
        <footer className="site-foot">
          <span>
            <BookOpen size={14} /> Paperbound
          </span>
          <span>Research adventures</span>
        </footer>
      </main>
      {modal === "import" && (
        <ImportPaper
          aiAvailable={aiAvailable}
          hasNotes={notes.length > 0}
          onClose={() => setModal("")}
          onImport={(paper) => {
            setGame({ paper, notes: [], number: game.number + 1 });
            setView("Map");
            setModal("");
            setToast("Your expedition is ready. Enter the Trailhead to begin.");
          }}
        />
      )}
      {modal === "lesson" && (
        <Lesson
          key={index}
          index={index}
          paper={paper}
          cleared={index < progress}
          oldNote={notes[index]}
          onClose={() => setModal("")}
          onPass={finish}
        />
      )}
      {modal === "guide" && (
        <GuideTalk
          index={index}
          paper={paper}
          available={index <= progress}
          onClose={() => setModal("")}
          onPlay={() => visit(index)}
        />
      )}
      {modal === "locked" && (
        <Modal title={stops[index].area} onClose={() => setModal("")}>
          <div className="locked-msg">
            <LockKeyhole size={26} />
            <h3>Level {index + 1} is locked</h3>
            <p>Complete {stops[index - 1].area} to unlock this stop.</p>
          </div>
          <button className="primary full" onClick={() => visit(current)}>
            Go to current level <ArrowRight size={16} />
          </button>
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast">
          <Check size={16} />
          {toast}
        </div>
      )}
    </>
  );
}

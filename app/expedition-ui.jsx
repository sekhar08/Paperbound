"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  ExternalLink,
  FileText,
  Link as LinkIcon,
  LoaderCircle,
  MessageCircle,
  ScrollText,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { stops } from "../lib/world";

export function Portrait({ index = 0, className = "" }) {
  const s = stops[index];
  return (
    <span
      className={"portrait " + className}
      style={{ "--portrait-color": s.color }}
    >
      <img src={"/art/" + s.art + ".png"} alt={s.guide} />
    </span>
  );
}
export function Modal({ title, onClose, children, wide = false }) {
  const ref = useRef(null),
    heading = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
      dialog.close();
    };
  }, []);
  return (
    <dialog
      className={wide ? "modal wide" : "modal"}
      ref={ref}
      aria-labelledby={heading}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const rect = ref.current.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            onClose();
        }
      }}
    >
      <header className="modal-head">
        <h2 id={heading}>{title}</h2>
        <button
          className="icon-btn"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function ImportPaper({ onClose, onImport, hasNotes, aiAvailable }) {
  const [tab, setTab] = useState("link"),
    [url, setUrl] = useState(""),
    [file, setFile] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [ai, setAi] = useState(false);
  const controller = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setError("");
    if (tab === "file" && (!file || file.size > 4194304)) {
      setError("Choose a searchable PDF of up to 4 MB.");
      return;
    }
    let body, headers;
    if (tab === "file") {
      body = new FormData();
      body.set("paper", file);
      body.set("ai", String(ai));
    } else {
      body = JSON.stringify({ url, ai });
      headers = { "Content-Type": "application/json" };
    }
    controller.current = new AbortController();
    setBusy(true);
    try {
      const res = await fetch("/api/expedition", {
        method: "POST",
        body,
        headers,
        signal: controller.current.signal,
      });
      if (res.status === 413)
        throw new Error("Upload a PDF of up to 4 MB or use its public link.");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onImport(data);
    } catch (err) {
      if (err.name !== "AbortError")
        setError(err.message || "Import failed. Try another source.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title="New expedition" onClose={onClose}>
      <p className="muted">
        Bring a research paper to the Highlands. Its passages become the source
        material for five reading quests.
      </p>
      <div className="segmented">
        {[
          ["link", LinkIcon, "Paper link"],
          ["file", Upload, "Upload PDF"],
        ].map(([id, Icon, label]) => (
          <button
            key={id}
            disabled={busy}
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id);
              setError("");
            }}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          {tab === "link" ? (
            <label className="field">
              Public paper link
              <input
                autoComplete="url"
                type="url"
                placeholder="https://arxiv.org/abs/…"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <small>
                Use an arXiv link, a full-text article, or a direct PDF link.
              </small>
            </label>
          ) : (
            <label className="upload-box">
              <FileText size={30} />
              <b>{file?.name || "Choose a paper"}</b>
              <small>Searchable PDF · up to 4 MB</small>
              <input
                type="file"
                accept="application/pdf,.pdf"
                required
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          )}
          {aiAvailable && (
            <label className="opt">
              <input
                type="checkbox"
                checked={ai}
                onChange={(e) => setAi(e.target.checked)}
              />
              Generate NPC explanations with AI. Selected passages will be sent
              to the model.
            </label>
          )}
        </fieldset>
        {hasNotes && (
          <p className="notice">
            Starting a new expedition replaces this tab’s current journal.
          </p>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="primary full" disabled={busy}>
          {busy ? (
            <>
              <LoaderCircle size={16} className="spin" />
              Preparing your trail…
            </>
          ) : (
            <>
              Create expedition <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>
    </Modal>
  );
}

export function Lesson({ index, paper, cleared, oldNote, onPass, onClose }) {
  const stop = stops[index],
    c = paper.chapters[index];
  const [phase, setPhase] = useState(0),
    [choice, setChoice] = useState(null),
    [graded, setGraded] = useState(false),
    [note, setNote] = useState(oldNote || ""),
    [help, setHelp] = useState(false);
  const correct = choice === c.answer;
  const source = (
    <section className="excerpt">
      <div className="eyebrow">
        <BookOpen size={14} /> {c.label}
      </div>
      <p>{c.passage}</p>
      {c.url && (
        <a href={c.url} target="_blank" rel="noreferrer">
          Read in paper <ExternalLink size={13} />
        </a>
      )}
    </section>
  );
  return (
    <Modal wide title={stop.area} onClose={onClose}>
      <div className="lesson-steps">
        {["Read", "Challenge", "Reflect"].map((s, i) => (
          <span
            className={i === phase ? "here" : i < phase ? "done" : ""}
            key={s}
          >
            {i < phase ? <Check size={12} /> : i + 1} {s}
          </span>
        ))}
      </div>
      <div className="eyebrow green">
        LEVEL 0{index + 1} <span> / </span> {stop.skill}
      </div>
      <h3 className="lesson-title">{stop.title}</h3>
      {phase === 0 ? (
        <>
          <div className="dialogue">
            <Portrait index={index} />
            <div>
              <b>{stop.guide}</b>
              <p>{c.talk}</p>
            </div>
          </div>
          {source}
          <button className="primary full" onClick={() => setPhase(1)}>
            Take the challenge <ArrowRight size={16} />
          </button>
        </>
      ) : phase === 1 ? (
        <>
          <h4>{c.question}</h4>
          <div className="options">
            {c.options.map((o, i) => (
              <button
                key={i}
                aria-pressed={choice === i}
                disabled={graded && correct}
                onClick={() => {
                  setChoice(i);
                  setGraded(false);
                }}
                className={choice === i ? "chosen" : ""}
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {o}
              </button>
            ))}
          </div>
          <button className="link-btn" onClick={() => setHelp(!help)}>
            <MessageCircle size={15} />
            {help ? "Hide guide" : "Ask " + stop.guide + " for a hint"}
          </button>
          {help && (
            <div className="guide-help">
              <p>{c.hint}</p>
              {source}
            </div>
          )}
          {graded && (
            <p className={correct ? "success" : "error"} role="status">
              {correct
                ? "That’s right. Capture what you learned in your journal."
                : c.hint + " Try another answer."}
            </p>
          )}
          <button
            className="primary full"
            disabled={choice === null}
            onClick={() => {
              if (graded && correct) setPhase(2);
              else setGraded(true);
            }}
          >
            {graded && correct ? "Write field note" : "Check answer"}{" "}
            <ArrowRight size={16} />
          </button>
        </>
      ) : (
        <>
          <label className="field">
            {stop.note}
            <textarea
              placeholder="In my own words…"
              rows={4}
              value={note}
              maxLength={1400}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <details>
            <summary>Revisit the source</summary>
            {source}
          </details>
          <button
            className="primary full"
            disabled={!note.trim()}
            onClick={() => onPass(note.trim())}
          >
            <ScrollText size={16} />
            {cleared ? "Update field note" : "Complete level · +100 XP"}
          </button>
        </>
      )}
    </Modal>
  );
}
export function GuideTalk({ index, paper, onClose, onPlay, available }) {
  const [topic, setTopic] = useState(0);
  const s = stops[index],
    c = paper.chapters[index];
  return (
    <Modal title={"Meet " + s.guide} onClose={onClose}>
      <div className="guide-profile">
        <Portrait index={index} />
        <div>
          <div className="eyebrow">{s.role}</div>
          <h3>{s.guide}</h3>
          <small>{s.area}</small>
        </div>
      </div>
      <div className="segmented">
        {["My role", "The paper", "A hint"].map((q, i) => (
          <button
            aria-pressed={topic === i}
            onClick={() => setTopic(i)}
            key={q}
          >
            {q}
          </button>
        ))}
      </div>
      <p className="speech">{[s.cue, c.talk, c.hint][topic]}</p>
      {topic === 1 && (
        <p className="source-ref">
          <BookOpen size={14} />
          {c.label}
        </p>
      )}
      {available && (
        <button className="primary full" onClick={onPlay}>
          Visit {s.area} <ChevronRight size={15} />
        </button>
      )}
    </Modal>
  );
}

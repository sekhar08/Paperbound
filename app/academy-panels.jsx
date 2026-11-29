"use client";
import { useState } from "react";
import {
  BookOpen,
  Check,
  ExternalLink,
  Flame,
  Gem,
  KeyRound,
  Scroll,
  Sparkles,
  Star,
} from "lucide-react";
import { pages, folk, scholars } from "../lib/academy";
import { Modal } from "./expedition-ui";
export function Source({ chapter, revealed = false }) {
  return (
    <details className="source" open={revealed || undefined}>
      <summary>
        <BookOpen size={15} /> {chapter.label}
      </summary>
      <blockquote>{chapter.passage}</blockquote>
      {chapter.url && (
        <a href={chapter.url} target="_blank" rel="noreferrer">
          Read in paper <ExternalLink size={12} />
        </a>
      )}
    </details>
  );
}
export function Workbench({ onClose, onCraft }) {
  const [a, setA] = useState(false),
    [b, setB] = useState(false);
  const cells = [];
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 5; x++) {
      const left = x === 1 && y === 2,
        top = x === 1 && y === 0;
      const beam =
        (x === 0 && y === 2) ||
        (a && x === 1 && y === 1) ||
        (a && y === 0 && (b ? x >= 1 : x <= 1));
      cells.push(
        left || top ? (
          <button
            key={x + "," + y}
            aria-label={"Rotate " + (left ? "idea" : "method") + " prism"}
            onClick={() => (left ? setA(!a) : setB(!b))}
            className={"prism " + (left || a ? "lit" : "")}
          >
            {(left ? a : b) ? "╱" : "╲"}
          </button>
        ) : (
          <span key={x + "," + y} className={beam ? "lit" : ""}>
            {x === 0 && y === 2 ? (
              <Flame size={22} />
            ) : x === 4 && y === 0 ? (
              <Star size={22} />
            ) : beam ? (
              x === 1 ? (
                "│"
              ) : (
                "─"
              )
            ) : (
              "·"
            )}
          </span>
        ),
      );
    }
  return (
    <Modal title="Bram’s lens bench" onClose={onClose}>
      <p>
        Turn the two mirrored folios to carry lantern light to the star in the
        upper right.
      </p>
      <div className="optics">{cells}</div>
      <p aria-live="polite">
        {a && b
          ? "The star glows. Both folios are in focus."
          : a
            ? "Light reaches the upper mirror."
            : "The lantern shines into the lower mirror."}
      </p>
      <button className="primary full" disabled={!a || !b} onClick={onCraft}>
        Forge the star lens <Gem size={15} />
      </button>
    </Modal>
  );
}
export function Binding({ g, onClose, onBind }) {
  const [claim, C] = useState(""),
    [limit, L] = useState("");
  return (
    <Modal title="Bind the manuscript" onClose={onClose}>
      <p>
        The five leaves have returned. Give the next apprentice your reading of
        the paper.
      </p>
      <Source chapter={g.paper.chapters[3]} />
      <Source chapter={g.paper.chapters[4]} />
      <label className="field">
        What does this paper contribute?
        <textarea
          rows="2"
          maxLength={1000}
          value={claim}
          onChange={(e) => C(e.target.value)}
        />
      </label>
      <label className="field">
        What does the evidence leave open?
        <textarea
          rows="2"
          maxLength={1000}
          value={limit}
          onChange={(e) => L(e.target.value)}
        />
      </label>
      <button
        className="primary full"
        disabled={!claim.trim() || !limit.trim()}
        onClick={() => onBind(claim.trim() + "\n\n" + limit.trim())}
      >
        Seal the binding <Sparkles size={16} />
      </button>
    </Modal>
  );
}
export function Journal({ g, objective, onClose }) {
  return (
    <Modal title="Quest journal" onClose={onClose}>
      <div className="journal-focus">
        <small>TRACKED QUEST</small>
        <h3>{objective[0]}</h3>
        <p>{objective[1]}</p>
      </div>
      <h4>{g.paper.title}</h4>
      <div className="journal-leaves">
        {pages.map((p, i) => (
          <div key={p}>
            <span>
              {g.leaves.includes(i) ? (
                <Check size={16} />
              ) : (
                <Scroll size={16} />
              )}{" "}
              {p}
            </span>
            {g.leaves.includes(i) ? (
              <Source chapter={g.paper.chapters[i]} />
            ) : (
              <small>Missing leaf</small>
            )}
          </div>
        ))}
      </div>
      {g.bound && (
        <>
          <h4>Your inscription</h4>
          <p className="inscription">{g.note}</p>
        </>
      )}
      {g.legacyNotes?.length > 0 && (
        <details>
          <summary>Earlier field notes</summary>
          {g.legacyNotes.map((n, i) => (
            <p key={i}>{n}</p>
          ))}
        </details>
      )}
    </Modal>
  );
}
export function Satchel({ g, onClose }) {
  const items = [
    ["Lantern", Flame, "Reveals hidden writing in the moonwell."],
    [
      "Lens frame",
      KeyRound,
      "Holds the idea and method folios at Bram’s bench.",
    ],
    ["Star lens", Gem, "Opens the spire gate and focuses the star telescope."],
  ];
  return (
    <Modal title="Apprentice’s satchel" onClose={onClose}>
      {g.items.length === 0 && (
        <p>Your satchel is empty. Find Professor Elowen in the courtyard.</p>
      )}
      {items
        .filter(([n]) => g.items.includes(n))
        .map(([n, Icon, l]) => (
          <div className="bag-item" key={n}>
            <Icon />
            <div>
              <h4>{n}</h4>
              <p>{l}</p>
            </div>
          </div>
        ))}
      {g.charms.map((id) => (
        <div className="bag-item" key={id}>
          <Star />
          <div>
            <h4>{folk[id].name}’s star</h4>
            <p>A companion light earned by bringing back a scholar’s leaf.</p>
          </div>
        </div>
      ))}
      <p className="fine">
        {3 + (g.paper.specialists?.length || 0)} scholars inhabit this
        manuscript’s academy.
      </p>
    </Modal>
  );
}

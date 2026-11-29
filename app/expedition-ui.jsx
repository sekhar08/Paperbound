"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  FileText,
  Link as LinkIcon,
  LoaderCircle,
  Upload,
  X,
} from "lucide-react";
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
    <Modal title="Summon a manuscript" onClose={onClose}>
      <p className="muted">
        Bring a paper to Moonveil. Its passages become lost folios, and its
        complexity determines which scholars join the academy.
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
            A new manuscript replaces this tab’s current adventure and
            inventory.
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
              Calling the scholars…
            </>
          ) : (
            <>
              Begin adventure <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>
    </Modal>
  );
}

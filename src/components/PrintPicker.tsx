import { useEffect, useRef, useState } from "react";
import type { MemberResult, SquadPayload } from "@/lib/types";
import { renderPrint } from "@/lib/renderPrint";
import "./PrintPicker.css";

type Props = { squad: SquadPayload; members: MemberResult[] };

export default function PrintPicker({ squad, members }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const member = selected === null ? null : members[selected];

  useEffect(() => {
    if (!open) return;
    let active = true;
    const container = preview.current!;
    async function prepare() {
      try {
        const image = await renderPrint(squad, members, selected);
        if (!active) return;
        const blob = await new Promise<Blob | null>((resolve) => image.toBlob(resolve, "image/png"));
        if (!active) return;
        if (!blob) throw new Error("PNG encoding failed");
        const name = member ? member.username : "squad";
        const result = new File([blob], "squad-wrapped-" + squad.slug + "-" + name + ".png", { type: "image/png" });
        container.replaceChildren(image);
        container.scrollTop = 0;
        setFile(result);
      } catch {
        if (active) setMessage("The image couldn’t be created. Close the preview and try again.");
      }
    }
    void prepare();
    return () => {
      active = false;
      container.replaceChildren();
    };
  }, [open, selected, member, members, squad]);

  function download() {
    if (!file) return;
    const a = document.createElement("a");
    const url = URL.createObjectURL(file);
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function share() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: squad.squadName + " · " + squad.year });
    } catch (error) {
      if ((error as Error).name !== "AbortError") setMessage("Sharing failed. Download the PNG to share it manually.");
    }
  }
  const canShare = file && navigator.canShare?.({ files: [file] });
  return (
    <>
      <button
        type="button"
        className="btn-outline print-trigger"
        onClick={() => {
          setSelected(null);
          setMessage("");
          setFile(null);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        Share &amp; download cards
      </button>
      <dialog
        className="print-picker"
        ref={dialog}
        aria-labelledby="print-title"
        onClose={(event) => {
          event.stopPropagation();
          setOpen(false);
          setFile(null);
        }}
      >
        <div className="print-grid">
          <div className="print-panel">
            <div className="print-heading">
              <h2 id="print-title">Share cards</h2>
              <button className="print-close" type="button" aria-label="Close share cards" onClick={() => dialog.current?.close()}>
                ×
              </button>
            </div>
            <label htmlFor="print-choice">Choose a card</label>
            <select
              id="print-choice"
              value={selected ?? ""}
              onChange={(e) => {
                setMessage("");
                setFile(null);
                setSelected(e.target.value === "" ? null : Number(e.target.value));
              }}
            >
              <option value="">Full squad · {members.length} people</option>
              {members.map((m, i) => (
                <option key={m.username} value={i}>
                  @{m.username} · {m.award}
                </option>
              ))}
            </select>
            <div className="print-controls">
              {canShare && (
                <button type="button" onClick={() => void share()}>
                  Share image
                </button>
              )}
              <button type="button" onClick={download} disabled={!file}>
                Download PNG
              </button>
            </div>
            <div className="print-status" role="status">
              {message || (!file ? "Preparing image…" : member ? "1080 × 1350 px" : "Scroll to see the full poster")}
            </div>
          </div>
          <div
            ref={preview}
            className="print-preview"
            tabIndex={0}
            role="img"
            aria-label={
              member
                ? "@" +
                  member.username +
                  " • " +
                  member.award +
                  " • " +
                  member.stat.display +
                  " " +
                  member.stat.label +
                  " • " +
                  member.line
                : squad.squadName + " • " + members.map((m) => m.username + " — " + m.award).join(", ")
            }
          />
        </div>
      </dialog>
    </>
  );
}

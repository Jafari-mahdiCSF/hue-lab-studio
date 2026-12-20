import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { starters, generate, parseHash, type Swatch } from "@/lib/colors";
const emptyPalette: Swatch[] = [];
export type SavedPalette = { name: string; colors: string[] };
export function usePalette() {
  const [history, setHistory] = useState<Swatch[][]>([
    (starters[0]?.colors ?? []).map((hex) => ({ hex, locked: false })),
  ]);
  const [position, setPosition] = useState(0);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<SavedPalette[]>([]);
  const [mode, setMode] = useState("Analogous");
  const palette = history[position] ?? history[0] ?? emptyPalette;
  const change = useCallback(
    (next: Swatch[]) => {
      setHistory((h) => [...h.slice(0, position + 1), next]);
      setPosition((p) => p + 1);
    },
    [position],
  );
  const undo = useCallback(() => setPosition((p) => Math.max(0, p - 1)), []);
  const redo = useCallback(
    () => setPosition((p) => Math.min(history.length - 1, p + 1)),
    [history.length],
  );
  const regenerate = useCallback(() => change(generate(mode, palette)), [change, mode, palette]);
  useEffect(() => {
    const parsed = parseHash(window.location.hash);
    if (parsed) {
      setHistory([parsed]);
      setPosition(0);
    }
    try {
      const data: unknown = JSON.parse(localStorage.getItem("hue-lab-saved") ?? "[]");
      if (Array.isArray(data))
        setSaved(
          data.filter(
            (x): x is SavedPalette =>
              typeof x === "object" &&
              x !== null &&
              "name" in x &&
              typeof x.name === "string" &&
              "colors" in x &&
              Array.isArray(x.colors) &&
              x.colors.length === 5 &&
              x.colors.every((c: unknown) => typeof c === "string" && /^#[\da-f]{6}$/i.test(c)),
          ),
        );
    } catch {
      /* Storage can be unavailable in private browsing. */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      window.history.replaceState(
        null,
        "",
        `#palette=${palette.map((c) => c.hex.slice(1)).join("-")}`,
      );
  }, [palette, ready]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (
        t instanceof HTMLElement &&
        (t.matches('input,textarea,select,button,[role="combobox"]') || t.isContentEditable)
      )
        return;
      if (e.code === "Space" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        regenerate();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [regenerate, undo, redo]);
  function save() {
    const colors = palette.map((c) => c.hex);
    if (saved.some((s) => s.colors.join() === colors.join())) {
      toast("This palette is already saved");
      return;
    }
    const next = [
      ...saved,
      {
        name: `${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })} · Palette ${saved.length + 1}`,
        colors,
      },
    ];
    try {
      localStorage.setItem("hue-lab-saved", JSON.stringify(next));
      setSaved(next);
      toast.success("Palette saved");
    } catch {
      toast.error("Your browser could not save this palette");
    }
  }
  function remove(index: number) {
    const next = saved.filter((_, i) => i !== index);
    try {
      localStorage.setItem("hue-lab-saved", JSON.stringify(next));
      setSaved(next);
    } catch {
      toast.error("Your browser could not update saved palettes");
    }
  }
  return {
    palette,
    change,
    mode,
    setMode,
    undo,
    redo,
    regenerate,
    ready,
    saved,
    save,
    remove,
    canUndo: position > 0,
    canRedo: position < history.length - 1,
  };
}
export async function copy(value: string, label = value) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`Copied ${label}`);
  } catch {
    toast.error("Clipboard unavailable. Select and copy the text manually.");
  }
}

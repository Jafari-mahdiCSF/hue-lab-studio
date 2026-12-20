import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  GripVertical,
  Keyboard,
  LockKeyhole,
  Moon,
  Palette,
  Plus,
  Redo2,
  RotateCw,
  Sparkles,
  Sun,
  Trash2,
  Undo2,
  UnlockKeyhole,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Choice,
  ContrastChecker,
  ContrastMatrix,
  ExportPanel,
  LivePreview,
  ScalePanel,
  VisionPreview,
} from "@/components/lab-tools";
import { colorName, hsl, ink, modes, rgb, starters } from "@/lib/colors";
import { copy, usePalette } from "@/hooks/use-palette";
export default function HueLab() {
  const lab = usePalette();
  const [dark, setDark] = useState(false),
    [selected, setSelected] = useState(0),
    [drag, setDrag] = useState<number | null>(null),
    [draft, setDraft] = useState(""),
    [title, setTitle] = useState("Almaty Dusk");
  function edit(index: number, hex: string) {
    lab.change(lab.palette.map((c, i) => (i === index ? { ...c, hex } : c)));
    setTitle("Your own kind of beautiful");
  }
  function reorder(from: number, to: number) {
    const next = [...lab.palette];
    const [item] = next.splice(from, 1);
    if (item) {
      next.splice(to, 0, item);
      lab.change(next);
      setSelected(to);
    }
  }
  return (
    <div className={dark ? "lab dark" : "lab"}>
      <header className="topbar">
        <a href="#" className="brand" aria-label="Hue Lab home">
          <span className="brand-mark">
            <i />
            <i />
            <i />
          </span>
          Hue Lab<span className="brand-dot">.</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#palette" className="active">
            Palette
          </a>
          <a href="#accessibility">Accessibility</a>
          <a href="#preview">UI preview</a>
          <a href="#export">
            Export <ArrowUpRight size={12} />
          </a>
        </nav>
        <div className="nav-actions">
          <span className="local-badge">
            <i /> All local. All yours.
          </span>
          <button
            className="icon-button"
            aria-label="Toggle dark mode"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="nav-divider" />
          <Sheet>
            <SheetTrigger asChild>
              <button className="small-button">
                <Bookmark size={15} /> Saved <span>{lab.saved.length}</span>
              </button>
            </SheetTrigger>
            <SheetContent className={dark ? "dark bg-background text-foreground" : ""}>
              <SheetHeader>
                <SheetTitle>Saved palettes</SheetTitle>
                <SheetDescription>
                  Your personal color collection, stored in this browser.
                </SheetDescription>
              </SheetHeader>
              <div className="saved-list">
                {lab.saved.length === 0 ? (
                  <div className="saved-empty">
                    <Bookmark size={32} />
                    <h3>A home for your favorites.</h3>
                    <p>Save a palette you love. It will be waiting right here.</p>
                  </div>
                ) : (
                  lab.saved.map((s, i) => (
                    <div className="saved-item" key={`${s.name}-${i}`}>
                      <button
                        onClick={() => {
                          lab.change(s.colors.map((hex) => ({ hex, locked: false })));
                          setTitle(s.name);
                        }}
                      >
                        <span>{s.name}</span>
                        <div>
                          {s.colors.map((c, j) => (
                            <i key={j} style={{ background: c }} />
                          ))}
                        </div>
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Delete ${s.name}`}
                        onClick={() => lab.remove(i)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>
      <main>
        <section id="palette" className="hero">
          <div className="hero-eyebrow">
            <span /> YOUR COLOR PLAYGROUND
          </div>
          <h1>
            A little color.
            <br />
            <span>A lot of possibility.</span>
            <span className="hero-spark">
              <Sparkles />
            </span>
          </h1>
          <p>
            Beautiful palettes. Better contrast. Endless what-ifs.
            <br />A thoughtful little workspace for your next big idea.
          </p>
          <div className="hero-bottom">
            <div className="palette-title">
              <span className="palette-title-icon">
                <Palette size={17} />
              </span>
              <div>
                <strong>{title}</strong>
                <span>5 colors · a good place to start</span>
              </div>
            </div>
            <div className="palette-toolbar">
              <Choice label="Harmony mode" value={lab.mode} values={modes} onChange={lab.setMode} />
              <div className="history-buttons">
                <button
                  className="icon-button"
                  aria-label="Undo palette change"
                  disabled={!lab.canUndo}
                  onClick={lab.undo}
                >
                  <Undo2 size={17} />
                </button>
                <button
                  className="icon-button"
                  aria-label="Redo palette change"
                  disabled={!lab.canRedo}
                  onClick={lab.redo}
                >
                  <Redo2 size={17} />
                </button>
              </div>
              <button
                className="generate-button"
                onClick={() => {
                  lab.regenerate();
                  setTitle("A fresh perspective");
                }}
              >
                <RotateCw size={16} /> Generate <kbd>space</kbd>
              </button>
            </div>
          </div>
        </section>
        <section className="palette-section" aria-label="Current palette">
          <div className="swatches">
            {lab.palette.map((c, i) => {
              const [h, s, l] = hsl(c.hex);
              return (
                <div
                  key={i}
                  className={`swatch ${selected === i ? "selected" : ""}`}
                  draggable
                  onDragStart={() => setDrag(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (drag !== null) reorder(drag, i);
                    setDrag(null);
                  }}
                >
                  <div className="swatch-color" style={{ background: c.hex, color: ink(c.hex) }}>
                    <div className="swatch-top">
                      <button
                        className="swatch-select"
                        aria-label={`Select color ${i + 1}`}
                        aria-pressed={selected === i}
                        onClick={() => setSelected(i)}
                      >
                        {String(i + 1).padStart(2, "0")}
                        {selected === i && <span>SELECTED</span>}
                      </button>
                      <button
                        className={`lock-button ${c.locked ? "is-locked" : ""}`}
                        aria-label={`${c.locked ? "Unlock" : "Lock"} color ${i + 1}`}
                        onClick={() =>
                          lab.change(
                            lab.palette.map((a, j) => (i === j ? { ...a, locked: !a.locked } : a)),
                          )
                        }
                      >
                        {c.locked ? <LockKeyhole size={16} /> : <UnlockKeyhole size={16} />}
                      </button>
                    </div>
                    <button
                      className="swatch-copy"
                      aria-label={`Copy ${c.hex}`}
                      onClick={() => copy(c.hex)}
                    >
                      <Copy size={18} />
                      <span>Copy hex</span>
                    </button>
                    <div className="swatch-color-bottom">
                      <Popover>
                        <PopoverTrigger asChild>
                          <button aria-label={`Edit color ${i + 1}`} className="edit-button">
                            Edit color <Plus size={12} />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="color-editor">
                          <strong>Edit color {i + 1}</strong>
                          <input
                            type="color"
                            aria-label={`Color ${i + 1} picker`}
                            value={c.hex}
                            onChange={(e) => edit(i, e.target.value.toUpperCase())}
                          />
                          <input
                            aria-label={`Color ${i + 1} hex`}
                            value={draft || c.hex}
                            onChange={(e) => {
                              setDraft(e.target.value);
                              if (/^#[\da-f]{6}$/i.test(e.target.value)) {
                                edit(i, e.target.value.toUpperCase());
                                setDraft("");
                              }
                            }}
                            onBlur={() => setDraft("")}
                          />
                          <div className="reorder-controls">
                            <button disabled={i === 0} onClick={() => reorder(i, i - 1)}>
                              ← Move left
                            </button>
                            <button disabled={i === 4} onClick={() => reorder(i, i + 1)}>
                              Move right →
                            </button>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <GripVertical size={16} />
                    </div>
                  </div>
                  <button
                    className="swatch-info"
                    aria-label={`Select ${colorName(c.hex)}`}
                    onClick={() => setSelected(i)}
                  >
                    <div>
                      <strong>{c.hex}</strong>
                      {selected === i && <span className="selected-dot" />}
                    </div>
                    <span className="color-name">{colorName(c.hex)}</span>
                    <small>RGB {rgb(c.hex).join(", ")}</small>
                    <small>
                      HSL {Math.round(h)}°, {Math.round(s)}%, {Math.round(l)}%
                    </small>
                  </button>
                </div>
              );
            })}
          </div>
          <div className="palette-foot">
            <span>
              <Keyboard size={14} /> Press <kbd>space</kbd> to explore{" "}
              <span className="foot-dot">·</span> Lock what you love. Drag to rearrange.
            </span>
            <div>
              <button onClick={lab.save}>
                <Bookmark size={14} /> Save palette
              </button>
              <button onClick={() => copy(window.location.href, "palette link")}>
                <ArrowUpRight size={15} /> Share link
              </button>
            </div>
          </div>
        </section>
        <section className="starters" aria-label="Starter palettes">
          <div className="starter-heading">
            <span>A little inspiration</span>
            <small>CURATED, NOT RANDOM</small>
          </div>
          <div className="starter-list">
            {starters.map((s) => (
              <button
                key={s.name}
                className={title === s.name ? "starter active" : "starter"}
                onClick={() => {
                  lab.change(s.colors.map((hex) => ({ hex, locked: false })));
                  setTitle(s.name);
                  setSelected(0);
                }}
              >
                <div className="starter-colors">
                  {s.colors.map((c, i) => (
                    <i key={i} style={{ background: c }} />
                  ))}
                </div>
                <span>
                  {s.name}
                  {title === s.name ? <Check size={11} /> : <ArrowUpRight size={11} />}
                </span>
              </button>
            ))}
          </div>
        </section>
        <div className="workspace-divider">
          <span>THE DETAILS MAKE THE DIFFERENCE</span>
          <i />
        </div>
        <ScalePanel palette={lab.palette} selected={selected} />
        <div className="accessibility-grid">
          <ContrastChecker palette={lab.palette} />
          <ContrastMatrix palette={lab.palette} />
        </div>
        <VisionPreview palette={lab.palette} />
        <LivePreview palette={lab.palette} />
        <ExportPanel palette={lab.palette} />
        <section className="closing-note">
          <span className="brand-mark">
            <i />
            <i />
            <i />
          </span>
          <h2>Go make something colorful.</h2>
          <p>Free to explore. No sign-up. No data leaves your browser.</p>
          <button
            onClick={() => {
              lab.regenerate();
              setTitle("A fresh perspective");
              document.getElementById("palette")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            One more palette? <ArrowRight size={14} />
          </button>
        </section>
      </main>
      <footer>
        <span>
          Built by <strong>Mahdi Jafari</strong>
        </span>
        <span>A little tool, made with a lot of care.</span>
        <Popover>
          <PopoverTrigger asChild>
            <button>
              <Keyboard size={14} /> Keyboard shortcuts
            </button>
          </PopoverTrigger>
          <PopoverContent>
            <h3 className="shortcut-title">Keep your flow.</h3>
            <div className="shortcut">
              <span>Generate palette</span>
              <kbd>Space</kbd>
            </div>
            <div className="shortcut">
              <span>Undo</span>
              <kbd>Ctrl / ⌘ Z</kbd>
            </div>
            <div className="shortcut">
              <span>Redo</span>
              <kbd>Ctrl / ⌘ ⇧ Z</kbd>
            </div>
            <p className="panel-note">Shortcuts pause while editing or using controls.</p>
          </PopoverContent>
        </Popover>
      </footer>
      {lab.ready && (
        <span className="sr-only" data-testid="lab-ready">
          Workspace ready
        </span>
      )}
    </div>
  );
}

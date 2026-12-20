import { useState } from "react";
import {
  ArrowRight,
  ArrowLeftRight,
  Check,
  Copy,
  Code2,
  Eye,
  Moon,
  Sun,
  Sparkles,
  X,
  ExternalLink,
  CheckCircle2,
  Info,
} from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  contrast,
  suggestFix,
  simulate,
  simulations,
  ink,
  exportCode,
  scale,
  type Swatch,
} from "@/lib/colors";
import { copy } from "@/hooks/use-palette";
export function Choice({
  label,
  value,
  values,
  onChange,
}: {
  label: string;
  value: string;
  values: string[];
  onChange: (v: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="choice">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {values.map((v) => (
          <SelectItem key={v} value={v}>
            {v}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function SectionTitle({
  icon,
  title,
  description,
  extra,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>
          {icon}
          {title}
        </h2>
        <p>{description}</p>
      </div>
      {extra}
    </div>
  );
}
function ColorField({
  label,
  value,
  onChange,
  palette,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  palette: Swatch[];
}) {
  const [draft, setDraft] = useState("");
  return (
    <div className="color-field">
      <label>{label}</label>
      <div className="color-input">
        <input
          type="color"
          aria-label={`${label} picker`}
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
        />
        <input
          aria-label={`${label} hex`}
          value={draft || value}
          onChange={(e) => {
            setDraft(e.target.value);
            if (/^#[\da-f]{6}$/i.test(e.target.value)) {
              onChange(e.target.value.toUpperCase());
              setDraft("");
            }
          }}
          onBlur={() => setDraft("")}
        />
      </div>
      <div className="mini-palette">
        {palette.map((c, i) => (
          <button
            key={i}
            aria-label={`Use palette color ${i + 1} for ${label.toLowerCase()}`}
            style={{ background: c.hex }}
            onClick={() => {
              setDraft("");
              onChange(c.hex);
            }}
            className={value === c.hex ? "picked" : ""}
          />
        ))}
      </div>
    </div>
  );
}
export function ContrastChecker({ palette }: { palette: Swatch[] }) {
  const [text, setText] = useState("#344D43"),
    [bg, setBg] = useState("#F3E7D3");
  const ratio = contrast(text, bg);
  return (
    <section id="accessibility" className="panel contrast-panel">
      <SectionTitle
        icon={<CheckCircle2 size={18} />}
        title="Contrast checker"
        description="Great design is for everyone. Check your colors."
        extra={<span className="tiny-label">WCAG 2.1</span>}
      />
      <div className="checker-body">
        <div className="checker-controls">
          <div className="color-fields">
            <ColorField label="Text color" value={text} onChange={setText} palette={palette} />
            <button
              className="icon-button swap"
              aria-label="Swap text and background"
              onClick={() => {
                setText(bg);
                setBg(text);
              }}
            >
              <ArrowLeftRight size={16} />
            </button>
            <ColorField label="Background" value={bg} onChange={setBg} palette={palette} />
          </div>
          <div className="ratio-row">
            <strong data-testid="contrast-ratio">
              {ratio.toFixed(2)}
              <small>:1</small>
            </strong>
            <span className={ratio >= 4.5 ? "status pass" : "status fail"}>
              {ratio >= 4.5 ? <Check size={13} /> : <X size={13} />}{" "}
              {ratio >= 4.5 ? "Looking good" : "Needs improvement"}
            </span>
          </div>
          <div className="compliance">
            {[
              ["AA normal", 4.5],
              ["AA large", 3],
              ["AAA normal", 7],
              ["AAA large", 4.5],
            ].map(([label, limit]) => (
              <div key={label} className={ratio >= Number(limit) ? "pass" : "fail"}>
                <span>{label}</span>
                <span>
                  {ratio >= Number(limit) ? <Check size={13} /> : <X size={13} />}{" "}
                  {ratio >= Number(limit) ? "Pass" : "Fail"}
                </span>
              </div>
            ))}
          </div>
          <button className="text-button" onClick={() => setText(suggestFix(text, bg))}>
            <Sparkles size={14} /> Suggest fix <ArrowRight size={14} />
          </button>
        </div>
        <div className="contrast-demo" style={{ background: bg, color: text }}>
          <span className="overline">THE LITTLE THINGS</span>
          <h3>
            Make room for
            <br />
            good ideas.
          </h3>
          <p>A thoughtful palette turns an everyday interface into something worth remembering.</p>
          <button
            style={{ background: text, color: bg }}
            onClick={() => copy(`${text} on ${bg}`, "contrast pair")}
          >
            A little inspiration <ArrowRight size={14} />
          </button>
          <span className="preview-caption">Live contrast preview</span>
        </div>
      </div>
      <p className="panel-note">
        <Info size={13} /> Normal text ≥ 4.5:1 · Large text ≥ 3:1 · AAA normal ≥ 7:1
      </p>
    </section>
  );
}
export function ContrastMatrix({ palette }: { palette: Swatch[] }) {
  return (
    <section className="panel matrix-panel">
      <SectionTitle
        icon={<span className="matrix-icon">▦</span>}
        title="Contrast matrix"
        description="Every combination, at a glance."
      />
      <div className="matrix">
        <div />
        {palette.map((c, i) => (
          <div key={`h${i}`} className="matrix-header">
            <span style={{ background: c.hex }} />
            <small>{i + 1}</small>
          </div>
        ))}
        {palette.map((a, i) => (
          <div className="matrix-row" key={i}>
            <div className="matrix-header">
              <span style={{ background: a.hex }} />
              <small>{i + 1}</small>
            </div>
            {palette.map((b, j) => {
              const r = contrast(a.hex, b.hex);
              return (
                <button
                  key={j}
                  className={`matrix-cell ${i === j ? "same" : r >= 4.5 ? "good" : r >= 3 ? "warn" : "bad"}`}
                  title={`${a.hex} on ${b.hex}: ${r.toFixed(2)}:1 · ${r >= 4.5 ? "AA normal pass" : r >= 3 ? "AA large only" : "Fails AA"}`}
                  onClick={() => copy(r.toFixed(2) + ":1", "contrast ratio")}
                >
                  {i === j ? "—" : r.toFixed(2)}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="matrix-legend">
        <span>
          <i className="good" />
          AA normal
        </span>
        <span>
          <i className="warn" />
          AA large
        </span>
        <span>
          <i className="bad" />
          Fail
        </span>
      </div>
    </section>
  );
}
export function VisionPreview({ palette }: { palette: Swatch[] }) {
  const [mode, setMode] = useState("Normal vision");
  const colors = palette.map((c) => simulate(c.hex, mode));
  return (
    <section className="panel vision-panel">
      <SectionTitle
        icon={<Eye size={18} />}
        title="A different perspective"
        description="See your palette through a different lens."
        extra={
          <Choice
            label="Color blindness simulation"
            value={mode}
            values={simulations}
            onChange={setMode}
          />
        }
      />
      <div className="vision-layout">
        <div>
          <div className="vision-strip">
            {colors.map((c, i) => (
              <div key={i} style={{ background: c, color: ink(c) }}>
                <span>{i + 1}</span>
              </div>
            ))}
          </div>
          <p className="panel-note">
            {mode === "Normal vision"
              ? "Your original palette. Switch the lens to explore."
              : `${mode} · full-severity approximate simulation`}
          </p>
        </div>
        <div className="dashboard">
          <div className="dashboard-heading">
            <strong>Weekly overview</strong>
            <span>
              +24.8% <ArrowRight size={11} />
            </span>
          </div>
          <div className="chart">
            {[35, 56, 43, 73, 59, 88, 69, 94, 78, 100, 85, 112].map((height, i) => (
              <div key={i} style={{ height, background: colors[i % 3] }} />
            ))}
          </div>
          <div className="dashboard-bottom">
            <div>
              {["Projects", "Tasks", "Completed"].map((s, i) => (
                <span key={s}>
                  <i style={{ background: colors[i] }} />
                  {s}
                </span>
              ))}
            </div>
            <button
              style={{ background: colors[0], color: ink(colors[0] ?? "#7465A0") }}
              onClick={() => copy(colors.join(", "), "simulated palette")}
            >
              View report
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
export function LivePreview({ palette }: { palette: Swatch[] }) {
  const [dark, setDark] = useState(false),
    [annual, setAnnual] = useState(false),
    [subscribed, setSubscribed] = useState(false);
  const primary = palette[0]?.hex ?? "#7465A0",
    surface = palette[2]?.hex ?? "#F3E7D3",
    deep = palette[4]?.hex ?? "#344D43";
  return (
    <section id="preview" className="panel live-panel">
      <SectionTitle
        icon={<span>◈</span>}
        title="From palette to possibility"
        description="Your colors, in a real little interface."
        extra={
          <button
            className="small-button"
            aria-label="Toggle sample dark mode"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Moon size={14} /> : <Sun size={14} />} {dark ? "Dark" : "Light"}
          </button>
        }
      />
      <div
        className="sample-app"
        style={{ background: dark ? deep : surface, color: ink(dark ? deep : surface) }}
      >
        <div className="sample-nav">
          <strong>
            <span style={{ background: primary }} /> forma
          </strong>
          <div>
            Product <span>Resources</span>
          </div>
          <button
            style={{ background: primary, color: ink(primary) }}
            onClick={() => setSubscribed(true)}
          >
            {subscribed ? "You’re on the list" : "Get started"} <ArrowRight size={12} />
          </button>
        </div>
        <div className="sample-content">
          <div className="sample-hero">
            <span
              className="sample-tag"
              style={{ background: palette[1]?.hex, color: ink(palette[1]?.hex ?? primary) }}
            >
              LESS BUSYWORK. MORE POSSIBILITY.
            </span>
            <h3>
              Your next big idea.
              <br />A little more organized.
            </h3>
            <p>A calmer home for your projects, notes, and everything in between.</p>
            <button
              style={{ background: primary, color: ink(primary) }}
              onClick={() => setSubscribed(true)}
            >
              {subscribed ? "Welcome to forma" : "Find your flow"} <ArrowRight size={14} />
            </button>
            <span className="sample-trust">No credit card. Just good ideas.</span>
          </div>
          <div
            className="pricing"
            style={{
              background: dark ? "#25372E" : "#FFFFFF",
              color: dark ? "#F3E7D3" : "#344D43",
            }}
          >
            <div className="pricing-top">
              <span>THE EVERYDAY PLAN</span>
              <button onClick={() => setAnnual(!annual)}>{annual ? "Yearly" : "Monthly"} ↔</button>
            </div>
            <h4>Room to grow.</h4>
            <p>
              <strong>${annual ? "12" : "15"}</strong> / month
            </p>
            <small>Everything you need to make things happen.</small>
            <ul>
              {["Unlimited projects", "A space for every idea", "Your team, in sync"].map((t) => (
                <li key={t}>
                  <Check size={13} />
                  {t}
                </li>
              ))}
            </ul>
            <button
              style={{ background: primary, color: ink(primary) }}
              onClick={() => setSubscribed(true)}
            >
              {subscribed ? "You’re ready to go" : "Make yourself at home"} <ArrowRight size={13} />
            </button>
          </div>
        </div>
        <div
          className="sample-alert"
          style={{ background: palette[3]?.hex, color: ink(palette[3]?.hex ?? surface) }}
        >
          <CheckCircle2 size={14} />
          <span>
            {subscribed
              ? "Nice! Your workspace is ready to explore."
              : "All your ideas, safely in one place. You’re good to go."}
          </span>
        </div>
      </div>
    </section>
  );
}
function HighlightedCode({ code }: { code: string }) {
  return (
    <pre>
      <code>
        {code
          .split(/(#[\da-fA-F]{6}|'[^'\n]*'|"[^"\n]*"|\/\/[^\n]*|\/\*.*?\*\/|\b\d+\b)/g)
          .map((part, i) => (
            <span
              key={i}
              className={
                part.startsWith("#")
                  ? "code-color"
                  : part.startsWith("//") || part.startsWith("/*")
                    ? "code-comment"
                    : part.startsWith('"') || part.startsWith("'")
                      ? "code-string"
                      : /^\d+$/.test(part)
                        ? "code-number"
                        : ""
              }
            >
              {part}
            </span>
          ))}
      </code>
    </pre>
  );
}
export function ExportPanel({ palette }: { palette: Swatch[] }) {
  return (
    <section id="export" className="panel export-panel">
      <SectionTitle
        icon={<Code2 size={19} />}
        title="Made to ship"
        description="From inspiration to implementation. Copy and go."
        extra={<span className="tiny-label">DEVELOPER READY</span>}
      />
      <Tabs defaultValue="CSS">
        <TabsList className="export-tabs">
          {["CSS", "Tailwind", "JSON", "SCSS"].map((t) => (
            <TabsTrigger value={t} key={t}>
              {t === "CSS"
                ? "CSS variables"
                : t === "Tailwind"
                  ? "Tailwind config"
                  : t === "JSON"
                    ? "Design tokens"
                    : "SCSS"}
            </TabsTrigger>
          ))}
        </TabsList>
        {["CSS", "Tailwind", "JSON", "SCSS"].map((t) => (
          <TabsContent key={t} value={t}>
            <div className="code-window">
              <div className="code-bar">
                <span>
                  <i />
                  <i />
                  <i />{" "}
                  <span>
                    {t === "CSS"
                      ? "colors.css"
                      : t === "Tailwind"
                        ? "tailwind.config.js"
                        : t === "JSON"
                          ? "tokens.json"
                          : "_colors.scss"}
                  </span>
                </span>
                <button onClick={() => copy(exportCode(t, palette), `${t} code`)}>
                  <Copy size={13} /> Copy code
                </button>
              </div>
              <HighlightedCode code={exportCode(t, palette)} />
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <div className="export-foot">
        <span>
          <CheckCircle2 size={14} /> No dependencies. Just your colors.
        </span>
        <span>
          Crafted for your next project <ExternalLink size={12} />
        </span>
      </div>
    </section>
  );
}
export function ScalePanel({ palette, selected }: { palette: Swatch[]; selected: number }) {
  const hex = palette[selected]?.hex ?? "#7465A0";
  return (
    <section className="panel scale-panel">
      <SectionTitle
        icon={<span>◐</span>}
        title="Every shade of possibility"
        description="A complete tint & shade scale for your selected color."
        extra={
          <span className="scale-selected">
            <i style={{ background: hex }} />
            {hex}
          </span>
        }
      />
      <div className="scale-strip">
        {scale(hex).map((c) => (
          <button key={c.step} aria-label={`Copy shade ${c.step}`} onClick={() => copy(c.hex)}>
            <div style={{ background: c.hex, color: ink(c.hex) }}>
              {c.step === 500 && <span>BASE</span>}
            </div>
            <span>{c.step}</span>
            <small>{c.hex}</small>
          </button>
        ))}
      </div>
      <p className="panel-note">11 lightness steps · 50–950 · Click any shade to copy</p>
    </section>
  );
}

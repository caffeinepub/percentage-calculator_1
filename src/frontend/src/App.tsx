import { ScrollArea } from "@/components/ui/scroll-area";
import { RefreshCw, Ruler, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────
type Unit =
  | "meters"
  | "kilometers"
  | "centimeters"
  | "millimeters"
  | "feet"
  | "inches"
  | "yards"
  | "miles";

interface HistoryEntry {
  id: number;
  originalValue: number;
  from: Unit;
  to: Unit;
  result: number;
  timestamp: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────
const CONVERSION_FACTORS: Record<Unit, number> = {
  meters: 1,
  kilometers: 1000,
  centimeters: 0.01,
  millimeters: 0.001,
  feet: 0.3048,
  inches: 0.0254,
  yards: 0.9144,
  miles: 1609.344,
};

const UNIT_LABELS: Record<Unit, string> = {
  meters: "Meters (m)",
  kilometers: "Kilometers (km)",
  centimeters: "Centimeters (cm)",
  millimeters: "Millimeters (mm)",
  feet: "Feet (ft)",
  inches: "Inches (in)",
  yards: "Yards (yd)",
  miles: "Miles (mi)",
};

const UNIT_SYMBOLS: Record<Unit, string> = {
  meters: "m",
  kilometers: "km",
  centimeters: "cm",
  millimeters: "mm",
  feet: "ft",
  inches: "in",
  yards: "yd",
  miles: "mi",
};

const ALL_UNITS = Object.keys(CONVERSION_FACTORS) as Unit[];
const HISTORY_KEY = "lengthConverterHistory";
const MAX_HISTORY = 20;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function convertLength(value: number, from: Unit, to: Unit): number {
  return (value * CONVERSION_FACTORS[from]) / CONVERSION_FACTORS[to];
}

function formatNumber(num: number): string {
  if (num === 0) return "0";
  if (Math.abs(num) < 0.0001 || Math.abs(num) > 1_000_000)
    return num.toExponential(6);
  return Number.parseFloat(num.toFixed(6)).toString();
}

function loadHistory(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}

// ─── Sub-components ──────────────────────────────────────────────────────────
function UnitSelect({
  id,
  label,
  value,
  onChange,
  ocid,
}: {
  id: string;
  label: string;
  value: Unit;
  onChange: (v: Unit) => void;
  ocid: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          data-ocid={ocid}
          value={value}
          onChange={(e) => onChange(e.target.value as Unit)}
          className="w-full cursor-pointer appearance-none rounded-lg border-2 border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-800 shadow-sm transition-all focus:border-blue-500 focus:outline-none"
        >
          {ALL_UNITS.map((u) => (
            <option key={u} value={u}>
              {UNIT_LABELS[u]}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </div>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [inputStr, setInputStr] = useState("");
  const [fromUnit, setFromUnit] = useState<Unit>("meters");
  const [toUnit, setToUnit] = useState<Unit>("feet");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [errorKey, setErrorKey] = useState(0);
  const [resultKey, setResultKey] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [converting, setConverting] = useState(false);
  const convertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Real-time conversion
  useEffect(() => {
    if (inputStr === "") {
      setResult(null);
      setError("");
      return;
    }
    const val = Number.parseFloat(inputStr);
    if (Number.isNaN(val) || val < 0) {
      setError("⚠️ Please enter a valid positive number.");
      setErrorKey((k) => k + 1);
      setResult(null);
      return;
    }
    setError("");
    const res = convertLength(val, fromUnit, toUnit);
    setResult(res);
    setResultKey((k) => k + 1);
  }, [inputStr, fromUnit, toUnit]);

  const pushHistory = useCallback(
    (val: number, from: Unit, to: Unit, res: number) => {
      setHistory((prev) => {
        const next = [
          {
            id: Date.now(),
            originalValue: val,
            from,
            to,
            result: res,
            timestamp: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, MAX_HISTORY);
        saveHistory(next);
        return next;
      });
    },
    [],
  );

  const handleConvert = useCallback(() => {
    const val = Number.parseFloat(inputStr);
    if (Number.isNaN(val) || val < 0 || inputStr === "") {
      setError("⚠️ Please enter a valid positive number to convert.");
      setErrorKey((k) => k + 1);
      return;
    }
    setConverting(true);
    if (convertTimerRef.current) clearTimeout(convertTimerRef.current);
    convertTimerRef.current = setTimeout(() => {
      const res = convertLength(val, fromUnit, toUnit);
      setResult(res);
      setResultKey((k) => k + 1);
      setError("");
      pushHistory(val, fromUnit, toUnit, res);
      setConverting(false);
    }, 300);
  }, [inputStr, fromUnit, toUnit, pushHistory]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  }, []);

  const year = new Date().getFullYear();
  const hostname = window.location.hostname;
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <div className="flex min-h-screen flex-col">
      {/* ── Header ── */}
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Ruler className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold text-slate-800">
              Length<span className="text-blue-600">Converter</span>
            </span>
          </div>
          <nav className="hidden md:block" aria-label="Primary navigation">
            <ul className="flex gap-8">
              {["Home", "Tools", "About", "Contact"].map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    data-ocid={`nav.${item.toLowerCase()}.link`}
                    className="text-sm font-medium text-slate-500 transition-colors hover:text-blue-600"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="w-full max-w-[500px] rounded-2xl bg-white shadow-xl"
        >
          <div className="p-8 sm:p-10">
            {/* Card header */}
            <div className="mb-8 text-center">
              <h1 className="text-2xl font-bold text-slate-800">
                📏 Length Converter
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                Convert between different length units instantly
              </p>
            </div>

            {/* Value input */}
            <div className="mb-5">
              <label
                htmlFor="inputValue"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Enter Value
              </label>
              <input
                id="inputValue"
                data-ocid="converter.input"
                type="number"
                step="any"
                min="0"
                value={inputStr}
                onChange={(e) => setInputStr(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleConvert()}
                placeholder="Enter the value to convert"
                className="w-full rounded-lg border-2 border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm transition-all placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Unit selects */}
            <div className="mb-6 grid grid-cols-2 gap-4">
              <UnitSelect
                id="fromUnit"
                label="From"
                value={fromUnit}
                onChange={setFromUnit}
                ocid="converter.from.select"
              />
              <UnitSelect
                id="toUnit"
                label="To"
                value={toUnit}
                onChange={setToUnit}
                ocid="converter.to.select"
              />
            </div>

            {/* Convert button */}
            <button
              type="button"
              data-ocid="converter.primary_button"
              disabled={converting}
              onClick={handleConvert}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${converting ? "animate-spin" : ""}`}
              />
              {converting ? "Converting..." : "Convert Now"}
            </button>

            {/* Error */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key={errorKey}
                  data-ocid="converter.error_state"
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="error-shake mt-4 rounded-lg border-2 border-red-400 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Result */}
            <AnimatePresence mode="wait">
              {result !== null && !error && (
                <motion.div
                  key={resultKey}
                  data-ocid="converter.success_state"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="mt-6 rounded-xl border-2 border-blue-400 bg-gradient-to-br from-blue-50 to-blue-100 p-5 text-center"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Converted Result
                  </p>
                  <p className="mt-1 break-all text-3xl font-bold text-blue-600">
                    {formatNumber(result)} {UNIT_SYMBOLS[toUnit]}
                  </p>
                  <p className="mt-3 border-t border-blue-200 pt-3 text-xs text-slate-500">
                    {inputStr} {UNIT_SYMBOLS[fromUnit]} = {formatNumber(result)}{" "}
                    {UNIT_SYMBOLS[toUnit]}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── History ── */}
            <div className="mt-8 border-t border-slate-200 pt-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-800">
                  Conversion History
                </h2>
                <button
                  type="button"
                  data-ocid="history.delete_button"
                  onClick={clearHistory}
                  className="flex items-center gap-1.5 rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear History
                </button>
              </div>

              {history.length === 0 ? (
                <div
                  data-ocid="history.empty_state"
                  className="rounded-lg border border-slate-200 px-4 py-8 text-center text-sm italic text-slate-400"
                >
                  No conversions yet. Your conversions will appear here.
                </div>
              ) : (
                <ScrollArea className="h-[280px] rounded-lg border border-slate-200">
                  <ul>
                    {history.map((entry, i) => {
                      const d = new Date(entry.timestamp);
                      const dateStr = `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
                      return (
                        <li
                          key={entry.id}
                          data-ocid={`history.item.${i + 1}`}
                          className="flex items-center justify-between border-b border-slate-100 px-4 py-3 last:border-b-0"
                        >
                          <div>
                            <p className="text-sm text-slate-700">
                              {entry.originalValue} {UNIT_SYMBOLS[entry.from]}{" "}
                              <span className="text-slate-400">→</span>{" "}
                              {formatNumber(entry.result)}{" "}
                              {UNIT_SYMBOLS[entry.to]}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {dateStr}
                            </p>
                          </div>
                          <span className="ml-4 shrink-0 text-sm font-semibold text-blue-600">
                            {formatNumber(entry.result)}{" "}
                            {UNIT_SYMBOLS[entry.to]}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </ScrollArea>
              )}
            </div>
          </div>
        </motion.div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <p className="text-sm text-slate-500">
            © {year}. Built with ❤️ using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <div className="mt-2 flex justify-center gap-6">
            {["Privacy Policy", "Terms of Service", "Help Center"].map(
              (link) => (
                <button
                  key={link}
                  type="button"
                  className="text-xs text-slate-400 transition-colors hover:text-blue-600"
                >
                  {link}
                </button>
              ),
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

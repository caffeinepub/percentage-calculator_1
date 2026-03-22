import { Toaster } from "@/components/ui/sonner";
import { Calculator, Clock, Loader2, Percent, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  type HistoryEntry,
  useAddHistory,
  useClearHistory,
  useGetHistory,
} from "./hooks/useQueries";

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  const date = new Date(ms);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function NavBar() {
  return (
    <nav
      className="sticky top-0 z-50 fade-in-up"
      style={{
        background: "rgba(30, 15, 60, 0.7)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "#4361EE" }}
          >
            <Percent className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">
            % Calc
          </span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <a
            href="#calculators"
            className="text-white/70 hover:text-white text-sm transition-colors"
            data-ocid="nav.calculators.link"
          >
            Features
          </a>
          <a
            href="#history"
            className="text-white/70 hover:text-white text-sm transition-colors"
            data-ocid="nav.history.link"
          >
            History
          </a>
        </div>
        <button
          type="button"
          className="btn-primary text-sm font-semibold px-5 py-2 rounded-full"
          data-ocid="nav.getapp.button"
        >
          Get App
        </button>
      </div>
    </nav>
  );
}

interface CalcCardProps {
  title: string;
  label1: string;
  placeholder1: string;
  label2: string;
  placeholder2: string;
  onCalculate: (val1: string, val2: string) => void;
  result: string | null;
  isLoading: boolean;
  cardId: string;
  delay: string;
}

function CalcCard({
  title,
  label1,
  placeholder1,
  label2,
  placeholder2,
  onCalculate,
  result,
  isLoading,
  cardId,
  delay,
}: CalcCardProps) {
  const [val1, setVal1] = useState("");
  const [val2, setVal2] = useState("");

  const id1 = `${cardId}-input1`;
  const id2 = `${cardId}-input2`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate(val1, val2);
  };

  return (
    <div
      className={`glass-card rounded-2xl p-6 flex flex-col gap-5 transition-all duration-300 ${delay}`}
      data-ocid={`${cardId}.card`}
    >
      <h2 className="text-white text-xl font-bold text-center">{title}</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Input 1 */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor={id1} className="text-white/80 text-sm font-medium">
            {label1}
          </label>
          <div
            className="flex rounded-xl overflow-hidden border"
            style={{ borderColor: "rgba(255,255,255,0.2)" }}
          >
            <span
              aria-hidden="true"
              className="px-3 py-2.5 text-sm font-medium whitespace-nowrap"
              style={{
                background: "rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.75)",
                borderRight: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              {label1}
            </span>
            <input
              id={id1}
              type="number"
              step="any"
              value={val1}
              onChange={(e) => setVal1(e.target.value)}
              placeholder={placeholder1}
              className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
              style={{ background: "#F2F3F7", color: "#1a1a2e", minWidth: 0 }}
              data-ocid={`${cardId}.input`}
              required
            />
          </div>
        </div>

        {/* Input 2 */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor={id2} className="text-white/80 text-sm font-medium">
            {label2}
          </label>
          <div
            className="flex rounded-xl overflow-hidden border"
            style={{ borderColor: "rgba(255,255,255,0.2)" }}
          >
            <span
              aria-hidden="true"
              className="px-3 py-2.5 text-sm font-medium whitespace-nowrap"
              style={{
                background: "rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.75)",
                borderRight: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              {label2}
            </span>
            <input
              id={id2}
              type="number"
              step="any"
              value={val2}
              onChange={(e) => setVal2(e.target.value)}
              placeholder={placeholder2}
              className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
              style={{ background: "#F2F3F7", color: "#1a1a2e", minWidth: 0 }}
              data-ocid={`${cardId}.textarea`}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
          data-ocid={`${cardId}.submit_button`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Calculating…
            </>
          ) : (
            <>
              <Calculator className="w-4 h-4" />
              Calculate
            </>
          )}
        </button>
      </form>

      {/* Result */}
      <div
        style={{ borderTop: "1px solid rgba(255,255,255,0.15)" }}
        className="pt-4"
        data-ocid={`${cardId}.${result !== null ? "success_state" : "loading_state"}`}
      >
        <p className="text-white/60 text-xs font-medium uppercase tracking-wider mb-2">
          Result
        </p>
        <div
          className="rounded-xl px-4 py-3 text-center text-lg font-bold"
          style={{
            background:
              result !== null
                ? "rgba(67, 97, 238, 0.25)"
                : "rgba(255,255,255,0.07)",
            border: `1px solid ${result !== null ? "rgba(67,97,238,0.5)" : "rgba(255,255,255,0.1)"}`,
            color: result !== null ? "#a5b4fc" : "rgba(255,255,255,0.35)",
          }}
        >
          {result ?? "—"}
        </div>
      </div>
    </div>
  );
}

function HistorySection() {
  const { data: history, isLoading } = useGetHistory();
  const clearMutation = useClearHistory();

  const handleClear = async () => {
    try {
      await clearMutation.mutateAsync();
      toast.success("History cleared");
    } catch {
      toast.error("Failed to clear history");
    }
  };

  return (
    <section
      id="history"
      className="w-full py-12 px-4 fade-in-up-delay-4"
      style={{
        background: "linear-gradient(180deg, #0f1020 0%, #1a1830 100%)",
      }}
      data-ocid="history.section"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-white text-2xl font-bold flex items-center gap-2">
              <Clock className="w-6 h-6 text-blue-400" />
              Calculation History
            </h2>
            <p className="text-white/50 text-sm mt-1">
              Last 10 calculations, most recent first
            </p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            disabled={clearMutation.isPending || !history?.length}
            className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
            data-ocid="history.delete_button"
          >
            {clearMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            Clear History
          </button>
        </div>

        {isLoading ? (
          <div
            className="flex items-center justify-center py-16"
            data-ocid="history.loading_state"
          >
            <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
          </div>
        ) : !history?.length ? (
          <div
            className="text-center py-16 rounded-2xl"
            style={{
              border: "1px solid rgba(255,255,255,0.07)",
              background: "rgba(255,255,255,0.03)",
            }}
            data-ocid="history.empty_state"
          >
            <Percent className="w-12 h-12 text-white/20 mx-auto mb-3" />
            <p className="text-white/40 text-base font-medium">
              No calculations yet
            </p>
            <p className="text-white/25 text-sm mt-1">
              Your history will appear here
            </p>
          </div>
        ) : (
          <div
            className="overflow-x-auto rounded-2xl"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <table className="w-full text-sm" data-ocid="history.table">
              <thead>
                <tr
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    borderBottom: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <th className="text-left px-4 py-3 text-white/50 font-semibold text-xs uppercase tracking-wider">
                    Time
                  </th>
                  <th className="text-left px-4 py-3 text-white/50 font-semibold text-xs uppercase tracking-wider">
                    Type
                  </th>
                  <th className="text-left px-4 py-3 text-white/50 font-semibold text-xs uppercase tracking-wider">
                    Calculation
                  </th>
                  <th className="text-right px-4 py-3 text-white/50 font-semibold text-xs uppercase tracking-wider">
                    Result
                  </th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry: HistoryEntry, index: number) => (
                  <tr
                    key={String(entry.id)}
                    style={{
                      borderBottom:
                        index < history.length - 1
                          ? "1px solid rgba(255,255,255,0.05)"
                          : "none",
                    }}
                    className="hover:bg-white/5 transition-colors"
                    data-ocid={`history.row.${index + 1}`}
                  >
                    <td className="px-4 py-3 text-white/50 text-xs whitespace-nowrap">
                      {formatTimestamp(entry.timestamp)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs font-semibold px-2 py-1 rounded-full"
                        style={{
                          background: "rgba(67,97,238,0.25)",
                          color: "#a5b4fc",
                        }}
                      >
                        {entry.calcType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/80 font-mono text-xs">
                      {entry.expression}
                    </td>
                    <td
                      className="px-4 py-3 text-right font-bold"
                      style={{ color: "#a5b4fc" }}
                    >
                      {entry.result.toLocaleString(undefined, {
                        maximumFractionDigits: 6,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const addHistory = useAddHistory();
  const [result1, setResult1] = useState<string | null>(null);
  const [result2, setResult2] = useState<string | null>(null);
  const [loading1, setLoading1] = useState(false);
  const [loading2, setLoading2] = useState(false);

  const handleCalc1 = async (xStr: string, yStr: string) => {
    const x = Number.parseFloat(xStr);
    const y = Number.parseFloat(yStr);
    if (Number.isNaN(x) || Number.isNaN(y)) {
      toast.error("Please enter valid numbers");
      return;
    }
    const answer = (x / 100) * y;
    const expression = `${x}% of ${y}`;
    setLoading1(true);
    try {
      setResult1(
        answer.toLocaleString(undefined, { maximumFractionDigits: 6 }),
      );
      await addHistory.mutateAsync({
        calcType: "% of",
        expression,
        result: answer,
      });
      toast.success(
        `${x}% of ${y} = ${answer.toLocaleString(undefined, { maximumFractionDigits: 4 })}`,
      );
    } catch {
      toast.error("Failed to save calculation");
    } finally {
      setLoading1(false);
    }
  };

  const handleCalc2 = async (xStr: string, yStr: string) => {
    const x = Number.parseFloat(xStr);
    const y = Number.parseFloat(yStr);
    if (Number.isNaN(x) || Number.isNaN(y)) {
      toast.error("Please enter valid numbers");
      return;
    }
    if (y === 0) {
      toast.error("Whole value cannot be zero");
      return;
    }
    const answer = (x / y) * 100;
    const expression = `${x} / ${y} × 100`;
    setLoading2(true);
    try {
      setResult2(
        `${answer.toLocaleString(undefined, { maximumFractionDigits: 4 })}%`,
      );
      await addHistory.mutateAsync({
        calcType: "what %",
        expression,
        result: answer,
      });
      toast.success(
        `${x} is ${answer.toLocaleString(undefined, { maximumFractionDigits: 2 })}% of ${y}`,
      );
    } catch {
      toast.error("Failed to save calculation");
    } finally {
      setLoading2(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Toaster position="top-right" richColors />
      <NavBar />

      {/* Hero */}
      <header className="pt-16 pb-8 px-4 text-center fade-in-up">
        <div className="max-w-3xl mx-auto">
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-4"
            style={{ color: "#F5F6FF" }}
          >
            Fast, Accurate
            <br />
            <span style={{ color: "#c6a8ff" }}>Percentage</span> Calculations
          </h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: "#D6D0EA" }}>
            Two powerful calculators for all your percentage needs — from quick
            splits to precise ratios.
          </p>
        </div>
      </header>

      {/* Calculator Cards */}
      <section id="calculators" className="px-4 pb-16 fade-in-up-delay-2">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <CalcCard
            title="What is X% of Y?"
            label1="Percentage"
            placeholder1="e.g. 25"
            label2="Total Value"
            placeholder2="e.g. 200"
            onCalculate={handleCalc1}
            result={result1}
            isLoading={loading1}
            cardId="calc1"
            delay="fade-in-up-delay-2"
          />
          <CalcCard
            title="X is what % of Y?"
            label1="Part Value"
            placeholder1="e.g. 50"
            label2="Whole Value"
            placeholder2="e.g. 200"
            onCalculate={handleCalc2}
            result={result2}
            isLoading={loading2}
            cardId="calc2"
            delay="fade-in-up-delay-3"
          />
        </div>
      </section>

      {/* History */}
      <HistorySection />

      {/* Footer */}
      <footer
        className="text-center py-6 px-4 text-sm"
        style={{ background: "#0a0b18", color: "rgba(255,255,255,0.3)" }}
      >
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-white/70 underline transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}

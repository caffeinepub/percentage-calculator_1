import { Textarea } from "@/components/ui/textarea";
import { AlignLeft, BookOpen, Clock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";

interface TextStats {
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  characterCount: number;
  characterNoSpaces: number;
  avgWordLength: number | string;
  readingTime: number;
}

function analyzeText(text: string): TextStats {
  const words = text.trim()
    ? text
        .trim()
        .replace(/\s+/g, " ")
        .split(/\s/)
        .filter((w) => w.length > 0)
    : [];
  const wordCount = words.length;

  const sentenceRegex = /[.!?]+[\s\n]+|[\n\r]+/g;
  const sentences = text
    .split(sentenceRegex)
    .filter((s) => s.trim().length > 0);
  const sentenceCount = text.trim() ? sentences.length : 0;

  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const paragraphCount = paragraphs.length;

  const characterCount = text.length;
  const characterNoSpaces = text.replace(/\s/g, "").length;

  const avgWordLength =
    wordCount > 0
      ? (words.reduce((sum, word) => sum + word.length, 0) / wordCount).toFixed(
          2,
        )
      : 0;

  const readingTime = Math.ceil(wordCount / 200);

  return {
    wordCount,
    sentenceCount,
    paragraphCount,
    characterCount,
    characterNoSpaces,
    avgWordLength,
    readingTime,
  };
}

interface StatCardProps {
  value: number | string;
  label: string;
  delay?: number;
}

function StatCard({ value, label, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      whileHover={{ y: -3, transition: { duration: 0.18 } }}
      className="group relative bg-muted rounded-lg px-5 py-5 border-l-4 border-primary shadow-sm cursor-default"
      data-ocid="analyzer.stat.card"
    >
      <div className="text-3xl font-bold text-foreground font-display tabular-nums">
        {value}
      </div>
      <div className="text-sm text-muted-foreground mt-1 font-medium">
        {label}
      </div>
    </motion.div>
  );
}

const STAT_DEFS = [
  { key: "wordCount" as const, label: "Words" },
  { key: "sentenceCount" as const, label: "Sentences" },
  { key: "paragraphCount" as const, label: "Paragraphs" },
  { key: "characterCount" as const, label: "Characters" },
  { key: "characterNoSpaces" as const, label: "Chars (no spaces)" },
  { key: "avgWordLength" as const, label: "Avg. Word Length" },
];

export default function App() {
  const [text, setText] = useState("");
  const stats = analyzeText(text);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setText(e.target.value);
    },
    [],
  );

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-[hsl(210,29%,24%)] text-white py-8 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <BookOpen className="w-7 h-7 text-primary" />
            <h1 className="text-3xl font-bold font-display tracking-tight">
              Text Analyzer
            </h1>
          </div>
          <p className="text-white/70 font-sans text-base font-light">
            Count words, sentences, paragraphs, and more
          </p>
        </motion.div>
      </header>

      {/* Main */}
      <main className="flex-1 flex justify-center px-4 py-10">
        <div className="w-full max-w-3xl">
          {/* Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="bg-card rounded-xl shadow-md border border-border overflow-hidden"
          >
            {/* Textarea section */}
            <div className="p-6 pb-4">
              <label
                htmlFor="text-input"
                className="block text-sm font-semibold text-foreground mb-2"
              >
                <AlignLeft className="inline w-4 h-4 mr-1.5 text-muted-foreground" />
                Enter your text below:
              </label>
              <Textarea
                id="text-input"
                data-ocid="analyzer.textarea"
                value={text}
                onChange={handleChange}
                placeholder="Start typing or paste your text here…"
                className="min-h-[200px] resize-y text-base focus-visible:ring-2 focus-visible:ring-primary border-2 border-border transition-shadow"
              />
            </div>

            {/* Stat cards grid */}
            <div className="px-6 pb-5">
              <div
                className="grid gap-3"
                style={{
                  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                }}
              >
                {STAT_DEFS.map(({ key, label }, i) => (
                  <StatCard
                    key={key}
                    value={stats[key]}
                    label={label}
                    delay={i * 0.04}
                  />
                ))}
              </div>
            </div>

            {/* Reading time banner */}
            <AnimatePresence>
              {stats.wordCount > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mx-6 mb-6 overflow-hidden"
                  data-ocid="analyzer.reading_time.panel"
                >
                  <div className="bg-amber-50 border-l-4 border-amber-400 rounded-md px-4 py-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <p className="text-sm text-amber-800 font-medium">
                      Estimated reading time:{" "}
                      <strong className="text-amber-700">
                        {stats.readingTime} minute
                        {stats.readingTime !== 1 ? "s" : ""}
                      </strong>
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-muted border-t border-border py-5 px-4 text-center">
        <p className="text-xs text-muted-foreground">
          All analysis happens locally in your browser — no data is collected or
          stored
        </p>
        <p className="text-xs text-muted-foreground mt-1.5">
          © {currentYear}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";

interface TextStats {
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  characterCount: number;
  characterNoSpaces: number;
  avgWordLength: string;
  readingTime: number;
}

function analyzeText(text: string): TextStats {
  // Word count: Urdu Unicode sequences
  const words = text.trim()
    ? (text.trim().match(/[^\s]+/g) || []).filter((w) => w.trim().length > 0)
    : [];
  const wordCount = words.length;

  // Sentence count: split on Urdu punctuation followed by whitespace/newline, or newlines
  const sentences = text
    .split(/[۔؟!]+[\s\n]+|[\n\r]+/)
    .filter((s) => s.trim().length > 0);
  const sentenceCount = text.trim() ? sentences.length : 0;

  // Paragraph count: double newlines
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const paragraphCount = paragraphs.length;

  // Characters
  const characterCount = text.length;
  const characterNoSpaces = text.replace(/\s/g, "").length;

  // Average word length
  const totalWordLength = words.reduce((sum, word) => sum + word.length, 0);
  const avgWordLength =
    wordCount > 0 ? (totalWordLength / wordCount).toFixed(2) : "0";

  // Reading time (150 wpm for Urdu)
  const readingTime = Math.ceil(wordCount / 150);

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
  value: string | number;
  label: string;
  delay?: number;
}

function StatCard({ value, label, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -3, boxShadow: "0 8px 20px rgba(0,0,0,0.12)" }}
      className="bg-card rounded-lg p-6 text-center border-r-4 border-primary shadow-card cursor-default select-none"
      style={{ direction: "rtl" }}
    >
      <div
        className="text-4xl font-bold text-secondary mb-2 font-urdu"
        style={{ lineHeight: 1.4 }}
      >
        {value}
      </div>
      <div
        className="text-sm text-muted-foreground font-urdu"
        style={{ lineHeight: 2 }}
      >
        {label}
      </div>
    </motion.div>
  );
}

export default function App() {
  const [text, setText] = useState("");

  const stats = analyzeText(text);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setText(e.target.value);
    },
    [],
  );

  const statCards = [
    { value: stats.wordCount, label: "الفاظ" },
    { value: stats.sentenceCount, label: "جملے" },
    { value: stats.paragraphCount, label: "پیرا گراف" },
    { value: stats.characterCount, label: "حروف" },
    { value: stats.characterNoSpaces, label: "حروف (بغیر خالی جگہ)" },
    { value: stats.avgWordLength, label: "اوسط الفاظ کی لمبائی" },
  ];

  const currentYear = new Date().getFullYear();

  return (
    <div
      dir="rtl"
      lang="ur"
      className="min-h-screen bg-background flex flex-col"
    >
      {/* Header */}
      <header className="bg-secondary text-secondary-foreground py-8 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1
            className="text-3xl font-bold font-urdu mb-2"
            style={{ lineHeight: 2 }}
          >
            متن کا تجزیہ کار
          </h1>
          <p
            className="font-urdu text-secondary-foreground/80 font-light"
            style={{ lineHeight: 2 }}
          >
            الفاظ، جملے، پیرا گراف اور مزید شمار
          </p>
        </motion.div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">
        {/* Textarea */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-6"
        >
          <label
            htmlFor="textInput"
            className="block font-urdu font-semibold text-secondary mb-2"
            style={{ lineHeight: 2, direction: "rtl" }}
          >
            ذیل میں اپنا متن درج کریں:
          </label>
          <textarea
            id="textInput"
            data-ocid="text.input"
            value={text}
            onChange={handleChange}
            dir="rtl"
            placeholder="ٹائپ کرنا شروع کریں یا اپنا متن یہاں پیسٹ کریں..."
            className="w-full min-h-52 p-4 rounded-lg border-2 border-border bg-card text-foreground font-urdu resize-y transition-all duration-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 placeholder:text-muted-foreground"
            style={{ fontSize: "1.2rem", lineHeight: 2, direction: "rtl" }}
          />
        </motion.div>

        {/* Stats Grid */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6"
          data-ocid="stats.section"
        >
          {statCards.map((card, i) => (
            <StatCard
              key={card.label}
              value={card.value}
              label={card.label}
              delay={0.1 + i * 0.06}
            />
          ))}
        </div>

        {/* Reading Time Banner */}
        <AnimatePresence>
          {stats.readingTime > 0 && (
            <motion.div
              key="reading-time"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              data-ocid="reading_time.section"
              className="bg-accent text-accent-foreground border-r-4 border-warning rounded-lg px-5 py-4 font-urdu overflow-hidden"
              style={{ direction: "rtl", lineHeight: 2 }}
            >
              متوقع پڑھنے کا وقت:{" "}
              <strong className="text-warning">{stats.readingTime} منٹ</strong>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-muted border-t border-border py-4 px-6 text-center">
        <p
          className="font-urdu text-sm text-muted-foreground mb-1"
          style={{ direction: "rtl", lineHeight: 2 }}
        >
          تمام تجزیہ آپ کے براؤزر میں مقامی طور پر ہوتا ہے - کوئی ڈیٹا جمع یا
          ذخیرہ نہیں کیا جاتا
        </p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          &copy; {currentYear}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}

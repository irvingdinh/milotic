import {
  ArrowReloadHorizontalIcon,
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Lorem Ipsum Generator" },
];

// --- Lorem Ipsum source text ---

const WORDS = [
  "lorem",
  "ipsum",
  "dolor",
  "sit",
  "amet",
  "consectetur",
  "adipiscing",
  "elit",
  "sed",
  "do",
  "eiusmod",
  "tempor",
  "incididunt",
  "ut",
  "labore",
  "et",
  "dolore",
  "magna",
  "aliqua",
  "enim",
  "ad",
  "minim",
  "veniam",
  "quis",
  "nostrud",
  "exercitation",
  "ullamco",
  "laboris",
  "nisi",
  "aliquip",
  "ex",
  "ea",
  "commodo",
  "consequat",
  "duis",
  "aute",
  "irure",
  "in",
  "reprehenderit",
  "voluptate",
  "velit",
  "esse",
  "cillum",
  "fugiat",
  "nulla",
  "pariatur",
  "excepteur",
  "sint",
  "occaecat",
  "cupidatat",
  "non",
  "proident",
  "sunt",
  "culpa",
  "qui",
  "officia",
  "deserunt",
  "mollit",
  "anim",
  "id",
  "est",
  "laborum",
  "cras",
  "justo",
  "odio",
  "dapibus",
  "ac",
  "facilisis",
  "egestas",
  "maecenas",
  "faucibus",
  "mollis",
  "interdum",
  "morbi",
  "leo",
  "risus",
  "porta",
  "malesuada",
  "vestibulum",
  "ante",
  "primis",
  "orci",
  "luctus",
  "ultrices",
  "posuere",
  "cubilia",
  "curae",
  "nullam",
  "vitae",
  "congue",
  "mauris",
  "rhoncus",
  "aenean",
  "vel",
  "pretium",
  "viverra",
  "nunc",
  "lacinia",
  "suscipit",
  "tellus",
  "pellentesque",
  "habitant",
  "tristique",
  "senectus",
  "netus",
  "turpis",
  "massa",
  "tincidunt",
  "arcu",
  "dictum",
  "varius",
  "sapien",
  "fringilla",
  "quam",
  "feugiat",
  "blandit",
  "libero",
  "condimentum",
  "lacus",
  "integer",
  "felis",
  "donec",
  "semper",
  "vulputate",
  "bibendum",
  "imperdiet",
  "cursus",
  "euismod",
  "fermentum",
  "accumsan",
  "dignissim",
  "tortor",
  "auctor",
  "urna",
  "pharetra",
  "nisl",
  "elementum",
  "sagittis",
  "scelerisque",
  "purus",
  "lectus",
  "proin",
  "gravida",
  "hendrerit",
  "neque",
  "ornare",
  "lobortis",
  "sociis",
  "natoque",
  "penatibus",
  "magnis",
  "dis",
  "parturient",
  "montes",
  "nascetur",
  "ridiculus",
  "mus",
  "etiam",
  "platea",
  "dictumst",
  "quisque",
  "volutpat",
  "mattis",
  "pulvinar",
  "ligula",
  "ullamcorper",
  "metus",
  "hac",
  "habitasse",
  "potenti",
  "iaculis",
  "maximus",
  "sollicitudin",
  "convallis",
  "tempus",
  "finibus",
  "nam",
  "diam",
  "mi",
  "aliquet",
  "placerat",
  "eleifend",
  "nec",
  "erat",
  "praesent",
  "commodi",
  "consequuntur",
];

const FIRST_SENTENCE =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function generateSentence(startWithLorem: boolean): string {
  if (startWithLorem) return FIRST_SENTENCE;
  const len = 6 + Math.floor(Math.random() * 10); // 6-15 words
  const words: string[] = [];
  for (let i = 0; i < len; i++) {
    words.push(pickRandom(WORDS));
  }
  // Occasionally insert a comma after the 3rd-5th word
  if (len > 6 && Math.random() > 0.5) {
    const commaPos = 2 + Math.floor(Math.random() * 3);
    if (commaPos < words.length - 1) {
      words[commaPos] = words[commaPos] + ",";
    }
  }
  return capitalize(words.join(" ")) + ".";
}

function generateParagraph(startWithLorem: boolean): string {
  const sentenceCount = 4 + Math.floor(Math.random() * 4); // 4-7 sentences
  const sentences: string[] = [];
  for (let i = 0; i < sentenceCount; i++) {
    sentences.push(generateSentence(startWithLorem && i === 0));
  }
  return sentences.join(" ");
}

// --- Types ---

type Mode = "paragraphs" | "sentences" | "words";

const MODES: { value: Mode; label: string }[] = [
  { value: "paragraphs", label: "Paragraphs" },
  { value: "sentences", label: "Sentences" },
  { value: "words", label: "Words" },
];

const COUNTS: Record<Mode, number[]> = {
  paragraphs: [1, 3, 5, 10],
  sentences: [1, 3, 5, 10, 20],
  words: [10, 25, 50, 100, 200],
};

function generate(mode: Mode, count: number, startWithLorem: boolean): string {
  switch (mode) {
    case "paragraphs": {
      const paragraphs: string[] = [];
      for (let i = 0; i < count; i++) {
        paragraphs.push(generateParagraph(startWithLorem && i === 0));
      }
      return paragraphs.join("\n\n");
    }
    case "sentences": {
      const sentences: string[] = [];
      for (let i = 0; i < count; i++) {
        sentences.push(generateSentence(startWithLorem && i === 0));
      }
      return sentences.join(" ");
    }
    case "words": {
      const words: string[] = [];
      if (startWithLorem) {
        words.push("lorem", "ipsum");
      }
      while (words.length < count) {
        words.push(pickRandom(WORDS));
      }
      return capitalize(words.slice(0, count).join(" ")) + ".";
    }
  }
}

// --- Component ---

export const LoremIpsumPage = () => {
  usePageTitle("Lorem Ipsum Generator");
  usePageBreadcrumb(breadcrumbs);

  const [mode, setMode] = useState<Mode>("paragraphs");
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(() => {
    setOutput(generate(mode, count, startWithLorem));
    setCopied(false);
  }, [mode, count, startWithLorem]);

  const handleCopy = useCallback(async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [output]);

  const handleClear = useCallback(() => {
    setOutput("");
    setCopied(false);
  }, []);

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Lorem Ipsum Generator</h2>
          <p className="text-muted-foreground text-sm">
            Generate placeholder text for mockups and prototyping.
          </p>
        </div>

        {/* Mode selector */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Type</label>
          <div className="flex gap-1">
            {MODES.map((m) => (
              <Button
                key={m.value}
                variant={mode === m.value ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setMode(m.value);
                  setCount(COUNTS[m.value][1]);
                }}
              >
                {m.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Count selector */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Count</label>
          <div className="flex gap-1">
            {COUNTS[mode].map((n) => (
              <Button
                key={n}
                variant={count === n ? "default" : "outline"}
                size="sm"
                className="min-w-[3rem]"
                onClick={() => setCount(n)}
              >
                {n}
              </Button>
            ))}
          </div>
        </div>

        {/* Start with "Lorem ipsum..." checkbox */}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={startWithLorem}
            onChange={(e) => setStartWithLorem(e.target.checked)}
            className="accent-primary size-4 rounded"
          />
          Start with "Lorem ipsum dolor sit amet..."
        </label>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={handleGenerate}>
            <HugeiconsIcon
              icon={ArrowReloadHorizontalIcon}
              className="size-4"
            />
            Generate
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!output}
          >
            <HugeiconsIcon
              icon={copied ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={!output}
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Clear
          </Button>
        </div>

        {/* Output */}
        {output && (
          <div className="flex flex-col gap-2">
            <label className="text-muted-foreground text-xs font-medium">
              {mode === "paragraphs"
                ? `${count} paragraph${count > 1 ? "s" : ""}`
                : mode === "sentences"
                  ? `${count} sentence${count > 1 ? "s" : ""}`
                  : `${count} words`}
            </label>
            <div className="bg-muted/50 rounded-lg border p-4">
              <p className="text-sm leading-relaxed whitespace-pre-line">
                {output}
              </p>
            </div>
          </div>
        )}
      </div>
    </Container>
  );
};

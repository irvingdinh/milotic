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
  { label: "UUID / ULID Generator" },
];

// --- Generators ---

function generateUUIDv4(): string {
  return crypto.randomUUID();
}

function generateUUIDv7(): string {
  const now = Date.now();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);

  // 48-bit timestamp (ms since epoch)
  bytes[0] = (now / 2 ** 40) & 0xff;
  bytes[1] = (now / 2 ** 32) & 0xff;
  bytes[2] = (now / 2 ** 24) & 0xff;
  bytes[3] = (now / 2 ** 16) & 0xff;
  bytes[4] = (now / 2 ** 8) & 0xff;
  bytes[5] = now & 0xff;

  // Version 7
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  // Variant 10xx
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function generateULID(): string {
  const now = Date.now();

  // Timestamp: 48 bits -> 10 Crockford base32 chars
  let t = now;
  const timePart: string[] = [];
  for (let i = 0; i < 10; i++) {
    timePart.unshift(CROCKFORD[t % 32]);
    t = Math.floor(t / 32);
  }

  // Random: 80 bits -> 16 Crockford base32 chars
  const randBytes = new Uint8Array(10);
  crypto.getRandomValues(randBytes);

  let bits = 0n;
  for (const b of randBytes) {
    bits = (bits << 8n) | BigInt(b);
  }

  const randPart: string[] = [];
  for (let i = 0; i < 16; i++) {
    randPart.unshift(CROCKFORD[Number(bits & 31n)]);
    bits >>= 5n;
  }

  return timePart.join("") + randPart.join("");
}

// --- Types ---

type GeneratorType = "uuidv4" | "uuidv7" | "ulid";

const generators: Record<GeneratorType, { label: string; fn: () => string }> = {
  uuidv4: { label: "UUID v4", fn: generateUUIDv4 },
  uuidv7: { label: "UUID v7", fn: generateUUIDv7 },
  ulid: { label: "ULID", fn: generateULID },
};

interface GeneratedItem {
  id: string;
  type: GeneratorType;
  value: string;
}

// --- Component ---

const COUNTS = [1, 5, 10] as const;

let nextId = 0;

export const UuidGeneratorPage = () => {
  usePageTitle("UUID / ULID Generator");
  usePageBreadcrumb(breadcrumbs);

  const [count, setCount] = useState<(typeof COUNTS)[number]>(1);
  const [items, setItems] = useState<GeneratedItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleGenerate = useCallback(
    (type: GeneratorType) => {
      const gen = generators[type];
      const newItems: GeneratedItem[] = [];
      for (let i = 0; i < count; i++) {
        newItems.push({
          id: String(++nextId),
          type,
          value: gen.fn(),
        });
      }
      setItems(newItems);
      setCopiedId(null);
    },
    [count],
  );

  const handleCopy = useCallback(async (id: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  const handleCopyAll = useCallback(async () => {
    if (items.length === 0) return;
    const text = items.map((item) => item.value).join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedId("all");
    setTimeout(() => setCopiedId(null), 2000);
  }, [items]);

  const handleClear = useCallback(() => {
    setItems([]);
    setCopiedId(null);
  }, []);

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">UUID / ULID Generator</h2>
          <p className="text-muted-foreground text-sm">
            Generate UUIDs (v4, v7) and ULIDs on demand. All generated
            client-side.
          </p>
        </div>

        {/* Count selector */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Count</label>
          <div className="flex gap-1">
            {COUNTS.map((n) => (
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

        {/* Generate buttons */}
        <div className="flex flex-wrap gap-2">
          {(
            Object.entries(generators) as [
              GeneratorType,
              (typeof generators)[GeneratorType],
            ][]
          ).map(([type, gen]) => (
            <Button
              key={type}
              variant="outline"
              size="sm"
              onClick={() => handleGenerate(type)}
            >
              <HugeiconsIcon
                icon={ArrowReloadHorizontalIcon}
                className="size-4"
              />
              {gen.label}
            </Button>
          ))}

          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyAll}
            disabled={items.length === 0}
          >
            <HugeiconsIcon
              icon={copiedId === "all" ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copiedId === "all" ? "Copied" : "Copy All"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={items.length === 0}
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Clear
          </Button>
        </div>

        {/* Results */}
        {items.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">
              {generators[items[0].type].label}
              {items.length > 1 && ` (${items.length})`}
            </label>
            <div className="divide-border divide-y rounded-lg border">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <span className="min-w-0 truncate font-mono text-sm">
                    {item.value}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0"
                    onClick={() => handleCopy(item.id, item.value)}
                  >
                    <HugeiconsIcon
                      icon={
                        copiedId === item.id ? CheckmarkCircleIcon : Copy01Icon
                      }
                      className="size-3.5"
                    />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Container>
  );
};

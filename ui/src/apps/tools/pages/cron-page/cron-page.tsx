import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useMemo, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Cron Builder" },
];

const PRESETS: { label: string; value: string }[] = [
  { label: "Every minute", value: "* * * * *" },
  { label: "Every 15 min", value: "*/15 * * * *" },
  { label: "Hourly", value: "0 * * * *" },
  { label: "Daily midnight", value: "0 0 * * *" },
  { label: "Weekdays 9 AM", value: "0 9 * * 1-5" },
  { label: "Every Monday", value: "0 0 * * 1" },
  { label: "Every 6 hours", value: "0 */6 * * *" },
  { label: "1st of month", value: "0 0 1 * *" },
];

const FIELD_DEFS = [
  { label: "Minute", short: "MIN", min: 0, max: 59, placeholder: "0-59" },
  { label: "Hour", short: "HOUR", min: 0, max: 23, placeholder: "0-23" },
  {
    label: "Day of Month",
    short: "DOM",
    min: 1,
    max: 31,
    placeholder: "1-31",
  },
  { label: "Month", short: "MON", min: 1, max: 12, placeholder: "1-12" },
  {
    label: "Day of Week",
    short: "DOW",
    min: 0,
    max: 6,
    placeholder: "0-6",
  },
];

const MONTH_NAMES = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function parseCronField(
  expr: string,
  min: number,
  max: number,
): Set<number> | null {
  if (!expr) return null;

  try {
    const values = new Set<number>();
    const parts = expr.split(",");

    for (const part of parts) {
      const trimmed = part.trim();
      if (!trimmed) return null;

      if (trimmed.includes("/")) {
        const [range, stepStr] = trimmed.split("/");
        const step = parseInt(stepStr, 10);
        if (isNaN(step) || step <= 0) return null;

        let start = min;
        let end = max;
        if (range !== "*") {
          if (range.includes("-")) {
            const [s, e] = range.split("-").map(Number);
            if (isNaN(s) || isNaN(e)) return null;
            start = s;
            end = e;
          } else {
            start = parseInt(range, 10);
            if (isNaN(start)) return null;
          }
        }

        for (let i = start; i <= end; i += step) values.add(i);
      } else if (trimmed.includes("-")) {
        const [start, end] = trimmed.split("-").map(Number);
        if (isNaN(start) || isNaN(end) || start > end) return null;
        for (let i = start; i <= end; i++) values.add(i);
      } else if (trimmed === "*") {
        for (let i = min; i <= max; i++) values.add(i);
      } else {
        const num = parseInt(trimmed, 10);
        if (isNaN(num) || num < min || num > max) return null;
        values.add(num);
      }
    }

    return values.size > 0 ? values : null;
  } catch {
    return null;
  }
}

function describeCron(fields: string[]): string | null {
  if (fields.length !== 5) return null;
  const [min, hour, dom, month, dow] = fields;

  if (fields.some((f) => !f.trim())) return null;

  // Validate all fields parse
  const parsed = fields.map((f, i) =>
    parseCronField(f, FIELD_DEFS[i].min, FIELD_DEFS[i].max),
  );
  if (parsed.some((p) => p === null)) return null;

  const segments: string[] = [];

  // Time part
  if (min === "*" && hour === "*") {
    segments.push("Every minute");
  } else if (min.startsWith("*/") && hour === "*") {
    const n = min.slice(2);
    segments.push(n === "1" ? "Every minute" : `Every ${n} minutes`);
  } else if (min === "0" && hour.startsWith("*/")) {
    const n = hour.slice(2);
    segments.push(n === "1" ? "Every hour" : `Every ${n} hours`);
  } else if (min === "0" && hour === "*") {
    segments.push("Every hour");
  } else if (hour === "*") {
    segments.push(`At minute ${min} of every hour`);
  } else {
    const hourNum = parseInt(hour, 10);
    const minStr = min.padStart(2, "0");
    if (!isNaN(hourNum)) {
      const period = hourNum >= 12 ? "PM" : "AM";
      const h12 = hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum;
      segments.push(`At ${h12}:${minStr} ${period}`);
    } else {
      segments.push(`At hour ${hour}, minute ${min}`);
    }
  }

  // Day of month
  if (dom !== "*") {
    if (dom.startsWith("*/")) {
      segments.push(`every ${dom.slice(2)} days`);
    } else if (dom.includes("-")) {
      segments.push(`on days ${dom} of the month`);
    } else if (dom.includes(",")) {
      segments.push(`on days ${dom} of the month`);
    } else {
      const n = parseInt(dom, 10);
      if (!isNaN(n)) {
        const suffix =
          n === 1 || n === 21 || n === 31
            ? "st"
            : n === 2 || n === 22
              ? "nd"
              : n === 3 || n === 23
                ? "rd"
                : "th";
        segments.push(`on the ${n}${suffix}`);
      } else {
        segments.push(`on day ${dom}`);
      }
    }
  }

  // Month
  if (month !== "*") {
    if (month.startsWith("*/")) {
      segments.push(`every ${month.slice(2)} months`);
    } else if (month.includes("-")) {
      const [s, e] = month.split("-").map(Number);
      if (!isNaN(s) && !isNaN(e) && s >= 1 && e <= 12) {
        segments.push(`from ${MONTH_NAMES[s]} to ${MONTH_NAMES[e]}`);
      } else {
        segments.push(`in months ${month}`);
      }
    } else if (month.includes(",")) {
      const names = month.split(",").map((m) => {
        const n = parseInt(m.trim(), 10);
        return !isNaN(n) && n >= 1 && n <= 12 ? MONTH_NAMES[n] : m;
      });
      segments.push(`in ${names.join(", ")}`);
    } else {
      const monthNum = parseInt(month, 10);
      if (!isNaN(monthNum) && monthNum >= 1 && monthNum <= 12) {
        segments.push(`in ${MONTH_NAMES[monthNum]}`);
      } else {
        segments.push(`in month ${month}`);
      }
    }
  }

  // Day of week
  if (dow !== "*") {
    if (dow.startsWith("*/")) {
      segments.push(`every ${dow.slice(2)} days of the week`);
    } else if (dow.includes("-")) {
      const [s, e] = dow.split("-").map(Number);
      if (!isNaN(s) && !isNaN(e) && s >= 0 && e <= 6) {
        segments.push(`${DAY_NAMES[s]} through ${DAY_NAMES[e]}`);
      } else {
        segments.push(`on days ${dow}`);
      }
    } else if (dow.includes(",")) {
      const days = dow.split(",").map((d) => {
        const n = parseInt(d.trim(), 10);
        return !isNaN(n) && n >= 0 && n <= 6 ? DAY_NAMES[n] : d;
      });
      segments.push(`on ${days.join(", ")}`);
    } else {
      const dowNum = parseInt(dow, 10);
      if (!isNaN(dowNum) && dowNum >= 0 && dowNum <= 6) {
        segments.push(`on ${DAY_NAMES[dowNum]}`);
      } else {
        segments.push(`on day of week ${dow}`);
      }
    }
  }

  return segments.join(", ");
}

function getNextExecutions(fields: string[], count: number): Date[] | null {
  if (fields.length !== 5) return null;

  const fieldSets = fields.map((f, i) =>
    parseCronField(f, FIELD_DEFS[i].min, FIELD_DEFS[i].max),
  );
  if (fieldSets.some((s) => s === null)) return null;

  const [minutes, hours, doms, months, dows] = fieldSets as Set<number>[];

  const results: Date[] = [];
  const now = new Date();
  const candidate = new Date(now);
  candidate.setSeconds(0, 0);
  candidate.setMinutes(candidate.getMinutes() + 1);

  // Scan up to 1 year of minutes
  const maxIterations = 525_600;
  for (let i = 0; i < maxIterations && results.length < count; i++) {
    if (
      minutes.has(candidate.getMinutes()) &&
      hours.has(candidate.getHours()) &&
      doms.has(candidate.getDate()) &&
      months.has(candidate.getMonth() + 1) &&
      dows.has(candidate.getDay())
    ) {
      results.push(new Date(candidate));
    }
    candidate.setMinutes(candidate.getMinutes() + 1);
  }

  return results;
}

function formatExecution(date: Date): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const d = days[date.getDay()];
  const m = months[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  const h = date.getHours().toString().padStart(2, "0");
  const min = date.getMinutes().toString().padStart(2, "0");
  return `${d}, ${m} ${day} ${year} at ${h}:${min}`;
}

export const CronPage = () => {
  usePageTitle("Cron Builder");
  usePageBreadcrumb(breadcrumbs);

  const [expression, setExpression] = useState("* * * * *");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const fields = useMemo(() => {
    const parts = expression.trim().split(/\s+/);
    return [
      parts[0] ?? "*",
      parts[1] ?? "*",
      parts[2] ?? "*",
      parts[3] ?? "*",
      parts[4] ?? "*",
    ];
  }, [expression]);

  const description = useMemo(() => describeCron(fields), [fields]);

  const nextRuns = useMemo(() => getNextExecutions(fields, 5), [fields]);

  const isValid = description !== null;

  const updateField = useCallback(
    (index: number, value: string) => {
      const next = [...fields];
      next[index] = value || "*";
      setExpression(next.join(" "));
    },
    [fields],
  );

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(expression);
    setCopiedField("expression");
    setTimeout(() => setCopiedField(null), 2000);
  }, [expression]);

  const handleClear = useCallback(() => {
    setExpression("* * * * *");
    setCopiedField(null);
  }, []);

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Cron Expression Builder</h2>
          <p className="text-muted-foreground text-sm">
            Build a cron schedule visually, see the next execution times.
          </p>
        </div>

        {/* Presets */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Presets</label>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button
                key={preset.value}
                variant={expression === preset.value ? "default" : "outline"}
                size="sm"
                onClick={() => setExpression(preset.value)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Expression Input */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Expression</label>
          <Input
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            className="font-mono text-base md:text-sm"
            placeholder="* * * * *"
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
          />
          {!isValid && expression.trim() && (
            <p className="text-destructive text-sm">
              Invalid cron expression. Use 5 fields: minute hour day-of-month
              month day-of-week.
            </p>
          )}
        </div>

        {/* Visual Field Editor */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Fields</label>
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {FIELD_DEFS.map((def, i) => {
              const fieldValue = fields[i] ?? "*";
              const fieldValid =
                parseCronField(fieldValue, def.min, def.max) !== null;
              return (
                <div key={def.label} className="flex flex-col gap-1.5">
                  <span className="text-muted-foreground text-center text-xs font-medium">
                    <span className="sm:hidden">{def.short}</span>
                    <span className="hidden sm:inline">{def.label}</span>
                  </span>
                  <Input
                    value={fieldValue}
                    onChange={(e) => updateField(i, e.target.value)}
                    className={`text-center font-mono text-base md:text-sm ${
                      !fieldValid ? "border-destructive" : ""
                    }`}
                    placeholder={def.placeholder}
                    spellCheck={false}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                  />
                </div>
              );
            })}
          </div>
          <p className="text-muted-foreground text-xs">
            Use <code className="bg-muted rounded px-1 py-0.5">*</code> for
            every, <code className="bg-muted rounded px-1 py-0.5">*/N</code> for
            steps, <code className="bg-muted rounded px-1 py-0.5">N-M</code> for
            ranges, <code className="bg-muted rounded px-1 py-0.5">N,M</code>{" "}
            for lists.
          </p>
        </div>

        {/* Human-readable Description */}
        {isValid && (
          <div className="bg-muted/50 flex items-center gap-3 rounded-lg border px-4 py-3">
            <span className="text-sm font-medium">{description}</span>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <HugeiconsIcon
              icon={
                copiedField === "expression" ? CheckmarkCircleIcon : Copy01Icon
              }
              className="size-4"
            />
            {copiedField === "expression" ? "Copied" : "Copy Expression"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={expression === "* * * * *"}
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Clear
          </Button>
        </div>

        {/* Next Executions */}
        {isValid && nextRuns && nextRuns.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">
              Next {nextRuns.length} Execution{nextRuns.length === 1 ? "" : "s"}
            </label>
            <div className="divide-border divide-y rounded-lg border">
              {nextRuns.map((date, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="bg-muted text-muted-foreground shrink-0 rounded px-1.5 py-0.5 font-mono text-xs">
                    #{i + 1}
                  </span>
                  <span className="font-mono text-sm tabular-nums">
                    {formatExecution(date)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {isValid && nextRuns && nextRuns.length === 0 && (
          <p className="text-muted-foreground text-sm">
            No executions found within the next year.
          </p>
        )}
      </div>
    </Container>
  );
};

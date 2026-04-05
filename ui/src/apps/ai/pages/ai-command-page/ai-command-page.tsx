import {
  Cancel01Icon,
  Copy01Icon,
  Delete02Icon,
  Edit02Icon,
  SentIcon,
  SparklesIcon,
  Tick01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useCallback, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useNavigate, useParams } from "react-router";
import remarkGfm from "remark-gfm";

import {
  deleteAiCommand,
  fetchAiCommand,
  streamAiCommand,
  updateAiCommand,
} from "@/apps/ai/lib/api";
import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { useAuth } from "@/apps/user/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

export const AiCommandPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const noCredits = !!user && user.credits <= 0;
  const queryClient = useQueryClient();

  const commandQuery = useQuery({
    queryKey: ["ai-commands", id],
    queryFn: () => fetchAiCommand(id!),
    enabled: !!id && !!user,
  });

  const command = commandQuery.data?.data;

  usePageTitle(command?.name ?? "AI Command");
  usePageBreadcrumb([
    { label: "AI", href: "/app/ai/ask" },
    { label: "My Commands", href: "/app/ai/commands" },
    { label: command?.name ?? "..." },
  ]);

  // --- Run state ---
  const [text, setText] = useState("");
  const [response, setResponse] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // --- Edit state ---
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editIcon, setEditIcon] = useState("");
  const [editPrompt, setEditPrompt] = useState("");

  const updateMutation = useMutation({
    mutationFn: () =>
      updateAiCommand(id!, {
        name: editName,
        icon: editIcon || undefined,
        system_prompt: editPrompt,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-commands", id] });
      setEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAiCommand(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-commands"] });
      navigate("/app/ai/commands");
    },
  });

  const handleRun = useCallback(async () => {
    if (noCredits) return;
    if (!text.trim() || streaming || !id) return;

    setResponse("");
    setError(null);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamAiCommand(
        id,
        text.trim(),
        (chunk) => setResponse((prev) => prev + chunk),
        (err) => setError(err),
        controller.signal,
      );
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError((err as Error).message);
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }, [text, streaming, id, noCredits, queryClient]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [response]);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    setText("");
    setResponse("");
    setError(null);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleRun();
      }
    },
    [handleRun],
  );

  const startEditing = useCallback(() => {
    if (!command) return;
    setEditName(command.name);
    setEditIcon(command.icon ?? "");
    setEditPrompt(command.system_prompt);
    setEditing(true);
  }, [command]);

  const handleEditSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editPrompt.trim()) return;
    updateMutation.mutate();
  };

  if (!user) {
    return (
      <Container>
        <div className="flex flex-col items-center justify-center gap-4 py-24">
          <p className="text-muted-foreground text-sm">
            Sign in to use AI commands.
          </p>
        </div>
      </Container>
    );
  }

  if (commandQuery.isLoading) {
    return (
      <Container>
        <div className="mx-auto max-w-2xl space-y-4 py-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-28 w-full" />
        </div>
      </Container>
    );
  }

  if (!command) {
    return (
      <Container>
        <div className="flex flex-col items-center justify-center gap-4 py-24">
          <p className="text-muted-foreground text-sm">Command not found.</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate("/app/ai/commands")}
          >
            Back to Commands
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <div className="py-6">
        <div className="mx-auto max-w-2xl space-y-4">
          {/* Command Header */}
          {!editing && (
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">{command.icon || "🤖"}</span>
                <h2 className="text-lg font-semibold">{command.name}</h2>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={startEditing}
                  className="h-8 w-8 p-0"
                >
                  <HugeiconsIcon icon={Edit02Icon} className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                  className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
                >
                  <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Edit Form */}
          {editing && (
            <form
              onSubmit={handleEditSubmit}
              className="bg-muted/50 flex flex-col gap-3 rounded-2xl p-4"
            >
              <div className="flex flex-col gap-3 md:flex-row">
                <div className="flex flex-col gap-1.5 md:w-16">
                  <Label className="text-muted-foreground text-xs">Icon</Label>
                  <Input
                    value={editIcon}
                    onChange={(e) => setEditIcon(e.target.value)}
                    maxLength={10}
                    className="text-center"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1.5">
                  <Label className="text-muted-foreground text-xs">Name</Label>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    maxLength={100}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-muted-foreground text-xs">
                  System Prompt
                </Label>
                <Textarea
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  className="min-h-28 text-base md:text-sm"
                  required
                  maxLength={5000}
                />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="submit"
                  size="sm"
                  disabled={updateMutation.isPending}
                >
                  <HugeiconsIcon icon={Tick01Icon} className="size-4" />
                  {updateMutation.isPending ? "Saving..." : "Save"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(false)}
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {/* Input */}
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter your text..."
            className="min-h-28"
            disabled={streaming}
          />

          {/* Actions */}
          <div className="flex items-center gap-2">
            {!streaming ? (
              <Button
                onClick={handleRun}
                disabled={!text.trim() || noCredits}
                size="sm"
              >
                <HugeiconsIcon icon={SentIcon} className="size-4" />
                {noCredits ? "No credits" : "Run \u00b7 1 credit"}
              </Button>
            ) : (
              <Button onClick={handleStop} variant="outline" size="sm">
                <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                Stop
              </Button>
            )}

            {response && !streaming && (
              <Button onClick={handleCopy} variant="outline" size="sm">
                <HugeiconsIcon icon={Copy01Icon} className="size-4" />
                {copied ? "Copied" : "Copy"}
              </Button>
            )}

            {(text || response) && (
              <Button onClick={handleClear} variant="outline" size="sm">
                <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                Clear
              </Button>
            )}
          </div>

          {/* Hint */}
          {!response && !streaming && !error && (
            <p className="text-muted-foreground text-xs">
              <kbd className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
                {navigator.platform?.includes("Mac") ? "\u2318" : "Ctrl"}+Enter
              </kbd>{" "}
              to run
            </p>
          )}

          {/* Zero credits */}
          {noCredits && !error && (
            <p className="text-muted-foreground text-sm">
              Your credits will refill to 100 at midnight UTC.
            </p>
          )}

          {/* Error */}
          {error && (
            <div className="bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {/* Response */}
          {(response || streaming) && (
            <div className="bg-muted/50 rounded-2xl px-5 py-4">
              <div className="mb-2 flex items-center gap-1.5">
                <HugeiconsIcon
                  icon={SparklesIcon}
                  className="text-muted-foreground size-3.5"
                />
                <span className="text-muted-foreground text-xs font-medium">
                  Response
                </span>
              </div>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {response || " "}
                </ReactMarkdown>
              </div>
              {streaming && (
                <span className="bg-foreground mt-1 inline-block h-4 w-1.5 animate-pulse rounded-sm" />
              )}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
};

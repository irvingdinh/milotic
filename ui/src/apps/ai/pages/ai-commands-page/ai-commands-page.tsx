import {
  Cancel01Icon,
  CommandIcon,
  Delete02Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { Link } from "react-router";

import {
  createAiCommand,
  deleteAiCommand,
  fetchAiCommands,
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [
  { label: "AI", href: "/app/ai/ask" },
  { label: "My Commands" },
];

export const AiCommandsPage = () => {
  usePageTitle("My AI Commands");
  usePageBreadcrumb(breadcrumbs);

  const { user, requestLoginDialog } = useAuth();
  const queryClient = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");

  const commandsQuery = useQuery({
    queryKey: ["ai-commands"],
    queryFn: fetchAiCommands,
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createAiCommand({
        name,
        icon: icon || undefined,
        system_prompt: systemPrompt,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-commands"] });
      setName("");
      setIcon("");
      setSystemPrompt("");
      setShowForm(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAiCommand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-commands"] });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !systemPrompt.trim()) return;
    createMutation.mutate();
  };

  if (!user) {
    return (
      <Container>
        <div className="flex flex-col items-center justify-center gap-4 py-24">
          <p className="text-muted-foreground text-sm">
            Sign in to create your own AI commands.
          </p>
          <Button size="sm" onClick={requestLoginDialog}>
            Sign in
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <div className="flex flex-col gap-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">My AI Commands</h2>
            <p className="text-muted-foreground mt-0.5 text-sm">
              Create custom AI tools with your own system prompts.
            </p>
          </div>
          {!showForm && (
            <Button size="sm" onClick={() => setShowForm(true)}>
              <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
              New Command
            </Button>
          )}
        </div>

        {/* Creation Form */}
        {showForm && (
          <>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-4 md:flex-row">
                <div className="flex flex-col gap-1.5 md:w-16">
                  <Label className="text-muted-foreground text-xs">Icon</Label>
                  <Input
                    placeholder="🤖"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    maxLength={10}
                    className="text-center"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1.5">
                  <Label className="text-muted-foreground text-xs">Name</Label>
                  <Input
                    placeholder="e.g. Code Reviewer, Email Drafter..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                  placeholder="Describe what this AI command should do. e.g. 'You are a code reviewer. Review the given code and provide feedback on code quality, bugs, and improvements.'"
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="min-h-32 text-base md:text-sm"
                  required
                  maxLength={5000}
                />
                <p className="text-muted-foreground text-xs">
                  {systemPrompt.length}/5000 characters
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="submit"
                  size="sm"
                  disabled={
                    !name.trim() ||
                    !systemPrompt.trim() ||
                    createMutation.isPending
                  }
                >
                  {createMutation.isPending ? "Creating..." : "Create Command"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowForm(false);
                    setName("");
                    setIcon("");
                    setSystemPrompt("");
                  }}
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                  Cancel
                </Button>
              </div>

              {createMutation.isError && (
                <p className="text-destructive text-sm">
                  Failed to create command. Please try again.
                </p>
              )}
            </form>

            <Separator />
          </>
        )}

        {/* Commands List */}
        {commandsQuery.isLoading && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        )}

        {commandsQuery.data && commandsQuery.data.data.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16">
            <div className="bg-muted flex size-12 items-center justify-center rounded-xl">
              <HugeiconsIcon
                icon={CommandIcon}
                className="text-muted-foreground size-6"
              />
            </div>
            <p className="text-muted-foreground text-sm">
              No commands yet. Create your first one above.
            </p>
          </div>
        )}

        {commandsQuery.data && commandsQuery.data.data.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {commandsQuery.data.data.map((cmd) => (
              <div
                key={cmd.id}
                className="border-border hover:bg-muted/50 group relative flex flex-col gap-2 rounded-xl border p-4 transition-colors"
              >
                <Link
                  to={`/app/ai/commands/${cmd.id}`}
                  className="absolute inset-0 rounded-xl"
                />
                <div className="flex items-center gap-2.5">
                  <div className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg text-lg">
                    {cmd.icon || "🤖"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold group-hover:underline">
                      {cmd.name}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {new Date(cmd.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
                  {cmd.system_prompt}
                </p>
                <div className="relative mt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      deleteMutation.mutate(cmd.id);
                    }}
                    className="text-muted-foreground hover:text-destructive relative z-10 text-xs transition-colors"
                  >
                    <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Container>
  );
};

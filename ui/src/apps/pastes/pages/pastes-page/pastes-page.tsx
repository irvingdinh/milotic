import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { logEvent } from "firebase/analytics";
import { type FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { createPaste, fetchPastes } from "@/apps/pastes/lib/api";
import { encryptBody } from "@/apps/pastes/lib/crypto";
import { useAuth } from "@/apps/user/components/auth-provider";
import { analytics } from "@/apps/user/lib/firebase";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [{ label: "Pastes" }];

const EXPIRY_OPTIONS = [
  { value: "never", label: "Never" },
  { value: "1h", label: "1 hour" },
  { value: "1d", label: "1 day" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
];

function computeExpiryDate(value: string): string | undefined {
  if (value === "never") return undefined;
  const now = new Date();
  const durations: Record<string, number> = {
    "1h": 60 * 60 * 1000,
    "1d": 24 * 60 * 60 * 1000,
    "7d": 7 * 24 * 60 * 60 * 1000,
    "30d": 30 * 24 * 60 * 60 * 1000,
  };
  return new Date(now.getTime() + durations[value]).toISOString();
}

export const PastesPage = () => {
  usePageTitle("Pastes");
  usePageBreadcrumb(breadcrumbs);

  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [password, setPassword] = useState("");
  const [expiry, setExpiry] = useState("never");
  const [burnAfterReading, setBurnAfterReading] = useState(false);

  const page = parseInt(searchParams.get("page") ?? "1", 10) || 1;
  const search = searchParams.get("search") ?? "";

  const createMutation = useMutation({
    mutationFn: async () => {
      let bodyToSend = body;
      let isEncrypted = false;
      let encryptionMetadata: string | undefined;

      if (password) {
        const encrypted = await encryptBody(body, password);
        bodyToSend = encrypted.ciphertext;
        isEncrypted = true;
        encryptionMetadata = JSON.stringify({
          salt: encrypted.salt,
          iv: encrypted.iv,
        });
      }

      return createPaste({
        title: title.trim() || undefined,
        body: bodyToSend,
        is_encrypted: isEncrypted,
        encryption_metadata: encryptionMetadata,
        expires_at: computeExpiryDate(expiry),
        burn_after_reading: burnAfterReading,
      });
    },
    onSuccess: (res) => {
      logEvent(analytics, "paste_created", { id: res.data.paste.id });
      queryClient.invalidateQueries({ queryKey: ["pastes"] });
      navigate(`/app/pastes/${res.data.paste.id}`, {
        state: { decryptedBody: body },
      });
    },
  });

  const pastesQuery = useQuery({
    queryKey: ["pastes", page, search],
    queryFn: () => fetchPastes({ page, search: search || undefined }),
    enabled: !!user,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    createMutation.mutate();
  };

  const setPage = (p: number) => {
    setSearchParams((prev) => {
      prev.set("page", String(p));
      return prev;
    });
  };

  const setSearch = (value: string) => {
    setSearchParams((prev) => {
      if (value) {
        prev.set("search", value);
      } else {
        prev.delete("search");
      }
      prev.set("page", "1");
      return prev;
    });
  };

  return (
    <Container>
      <div className="flex flex-col gap-8 py-8">
        {/* Creation Form */}
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Create a Paste</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              placeholder="Title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Textarea
              placeholder="Paste your content here..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="min-h-32 font-mono text-base md:text-sm"
              required
            />

            <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end">
              <div className="flex flex-row gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Label className="text-muted-foreground text-xs">
                    Password (optional)
                  </Label>
                  <Input
                    type="password"
                    placeholder="Encrypt with password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-muted-foreground text-xs">
                    Expires
                  </Label>
                  <Select value={expiry} onValueChange={setExpiry}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPIRY_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 md:gap-2">
                <div className="flex items-center gap-2">
                  <Switch
                    id="burn"
                    checked={burnAfterReading}
                    onCheckedChange={setBurnAfterReading}
                    size="sm"
                  />
                  <Label
                    htmlFor="burn"
                    className="text-muted-foreground text-xs"
                  >
                    Burn after reading
                  </Label>
                </div>

                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : "Create"}
                </Button>
              </div>
            </div>
          </form>

          {createMutation.isError && (
            <p className="text-destructive text-sm">
              Failed to create paste. Please try again.
            </p>
          )}
        </div>

        {/* Paste List (authenticated only) */}
        {user && (
          <>
            <Separator />

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
                <h2 className="text-lg font-semibold">Your Pastes</h2>
                <Input
                  placeholder="Search by title..."
                  className="md:max-w-xs"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {pastesQuery.isLoading && (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              )}

              {pastesQuery.data && pastesQuery.data.data.length === 0 && (
                <p className="text-muted-foreground py-8 text-center text-sm">
                  {search
                    ? "No pastes match your search."
                    : "You haven't created any pastes yet."}
                </p>
              )}

              {pastesQuery.data && pastesQuery.data.data.length > 0 && (
                <div className="flex flex-col gap-2">
                  {pastesQuery.data.data.map((item) => (
                    <Link
                      key={item.id}
                      to={`/app/pastes/${item.id}`}
                      className="border-border hover:bg-muted/50 flex items-center justify-between gap-4 rounded-lg border p-3 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{item.title}</p>
                        <div className="mt-1 flex gap-1.5">
                          {item.is_encrypted && (
                            <Badge variant="secondary" className="text-[10px]">
                              Encrypted
                            </Badge>
                          )}
                          {item.burn_after_reading && (
                            <Badge
                              variant="destructive"
                              className="text-[10px]"
                            >
                              Burns
                            </Badge>
                          )}
                          {item.expires_at && (
                            <Badge variant="outline" className="text-[10px]">
                              Expires
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-muted-foreground shrink-0 text-xs">
                        {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </Link>
                  ))}

                  {/* Pagination */}
                  {pastesQuery.data.meta.total_pages > 1 && (
                    <div className="flex items-center justify-between pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                      >
                        Previous
                      </Button>
                      <span className="text-muted-foreground text-sm">
                        Page {pastesQuery.data.meta.page} of{" "}
                        {pastesQuery.data.meta.total_pages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= pastesQuery.data.meta.total_pages}
                        onClick={() => setPage(page + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Container>
  );
};

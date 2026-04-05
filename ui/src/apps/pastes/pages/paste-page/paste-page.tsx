import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { fetchPaste } from "@/apps/pastes/lib/api";
import { decryptBody } from "@/apps/pastes/lib/crypto";
import { ShareButton } from "@/components/share-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export const PastePage = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const routerBody = (location.state as { decryptedBody?: string } | null)
    ?.decryptedBody;

  const [decryptedBody, setDecryptedBody] = useState<string | null>(
    routerBody ?? null,
  );
  const [password, setPassword] = useState("");
  const [decryptError, setDecryptError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["paste", id],
    queryFn: () => fetchPaste(id!),
    enabled: !!id,
    retry: false,
  });

  const paste = data?.data;

  const pasteTitle = paste?.title ?? "Paste";
  usePageTitle(pasteTitle);
  const breadcrumbs = useMemo(
    () => [{ label: "Pastes", href: "/app/pastes" }, { label: pasteTitle }],
    [pasteTitle],
  );
  usePageBreadcrumb(breadcrumbs);

  const handleDecrypt = async (e: FormEvent) => {
    e.preventDefault();
    if (!paste?.body || !paste.encryption_metadata) return;

    setDecryptError(null);
    try {
      const meta = JSON.parse(paste.encryption_metadata) as {
        salt: string;
        iv: string;
      };
      const plaintext = await decryptBody(
        paste.body,
        password,
        meta.salt,
        meta.iv,
      );
      setDecryptedBody(plaintext);
    } catch {
      setDecryptError("Wrong password. Please try again.");
    }
  };

  const displayBody =
    paste?.is_encrypted && !routerBody
      ? decryptedBody
      : (routerBody ?? paste?.body);

  const shortUrl = paste?.short_url
    ? `${window.location.origin}/r/${paste.short_url.slug}`
    : null;

  const handleCopyBody = () => {
    if (!displayBody) return;
    navigator.clipboard.writeText(displayBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyUrl = () => {
    if (!shortUrl) return;
    navigator.clipboard.writeText(shortUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  // When navigating from create, we have the body in router state.
  // Skip loading/error/burned checks — we can render immediately.
  const hasRouterBody = !!routerBody;

  if (isLoading && !hasRouterBody) {
    return (
      <Container>
        <div className="flex flex-col gap-4 py-8">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-48 w-full" />
        </div>
      </Container>
    );
  }

  if ((isError || !paste) && !hasRouterBody) {
    return (
      <Container>
        <div className="flex flex-col items-center gap-4 py-16">
          <p className="text-lg font-medium">Paste not found</p>
          <p className="text-muted-foreground text-sm">
            This paste does not exist, has expired, or has been removed.
          </p>
        </div>
      </Container>
    );
  }

  if (paste?.is_burned && paste.body === null && !hasRouterBody) {
    return (
      <Container>
        <div className="flex flex-col items-center gap-4 py-16">
          <p className="text-lg font-medium">This paste has been destroyed</p>
          <p className="text-muted-foreground text-sm">
            This paste was set to burn after reading and has already been
            viewed.
          </p>
        </div>
      </Container>
    );
  }

  // Encrypted paste that needs decryption
  if (paste?.is_encrypted && !displayBody) {
    return (
      <Container>
        <div className="flex flex-col gap-6 py-8">
          <div>
            <h1 className="text-xl font-semibold">{paste.title}</h1>
            <div className="mt-2 flex gap-1.5">
              <Badge variant="secondary" className="text-[10px]">
                Encrypted
              </Badge>
              {paste.burn_after_reading && (
                <Badge variant="destructive" className="text-[10px]">
                  Burns after reading
                </Badge>
              )}
            </div>
          </div>

          <div className="border-border max-w-sm rounded-lg border p-6">
            <p className="mb-4 text-sm">
              This paste is password-protected. Enter the password to decrypt.
            </p>
            <form onSubmit={handleDecrypt} className="flex flex-col gap-3">
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button type="submit" className="w-full">
                Decrypt
              </Button>
              {decryptError && (
                <p className="text-destructive text-sm">{decryptError}</p>
              )}
            </form>
          </div>
        </div>
      </Container>
    );
  }

  const title = paste?.title ?? "Paste";

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">{title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {paste?.created_at && (
                <p className="text-muted-foreground text-xs">
                  {new Date(paste.created_at).toLocaleString()}
                </p>
              )}
              {paste?.is_encrypted && (
                <Badge variant="secondary" className="text-[10px]">
                  Encrypted
                </Badge>
              )}
              {paste?.burn_after_reading && (
                <Badge variant="destructive" className="text-[10px]">
                  Burns after reading
                </Badge>
              )}
              {paste?.expires_at && (
                <Badge variant="outline" className="text-[10px]">
                  Expires {new Date(paste.expires_at).toLocaleString()}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyBody}>
              {copied ? "Copied!" : "Copy"}
            </Button>
            <ShareButton
              url={shortUrl ?? `${window.location.origin}/app/pastes/${id}`}
              title={title}
            />
          </div>
        </div>

        {/* Body */}
        <pre className="bg-muted rounded-lg p-4 font-mono text-sm break-words whitespace-pre-wrap">
          {displayBody}
        </pre>

        {/* Short URL */}
        {shortUrl && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-muted-foreground text-xs">Short URL:</p>
            <code className="bg-muted min-w-0 truncate rounded px-2 py-1 font-mono text-xs">
              {shortUrl}
            </code>
            <Button variant="ghost" size="sm" onClick={handleCopyUrl}>
              {copiedUrl ? "Copied!" : "Copy"}
            </Button>
          </div>
        )}
      </div>
    </Container>
  );
};

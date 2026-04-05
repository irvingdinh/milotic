import { useEffect, useState } from "react";

import { useAuth } from "@/apps/user/components/auth-provider.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldSeparator,
} from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Kbd } from "@/components/ui/kbd.tsx";
import { Label } from "@/components/ui/label.tsx";
import { SidebarMenuButton } from "@/components/ui/sidebar.tsx";

export const AppSidebarFooterUnauthenticated = () => {
  const {
    loading,
    pendingSignInLink,
    loginDialogRequested,
    sendMagicLink,
    signInWithGoogle,
    completePendingSignIn,
    clearLoginDialogRequest,
  } = useAuth();

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (pendingSignInLink) setOpen(true);
  }, [pendingSignInLink]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (loginDialogRequested) setOpen(true);
  }, [loginDialogRequested]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      clearLoginDialogRequest();
      setEmail("");
      setSent(false);
      setError(null);
    }
  };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setError(null);

    try {
      if (pendingSignInLink) {
        await completePendingSignIn(email);
      } else {
        await sendMagicLink(email);
        setSent(true);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <SidebarMenuButton asChild>
          <Button size="lg">Log In</Button>
        </SidebarMenuButton>
      </DialogTrigger>

      <DialogContent className="sm:max-w-sm">
        {sent ? (
          <>
            <DialogHeader>
              <DialogTitle>Check your email</DialogTitle>
              <DialogDescription>
                We sent a sign-in link to <strong>{email}</strong>. Click the
                link to continue.
              </DialogDescription>
            </DialogHeader>
            <Button variant="outline" onClick={() => handleOpenChange(false)}>
              Close
            </Button>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>
                {pendingSignInLink ? "Complete Sign-In" : "Log In"}
              </DialogTitle>
              <DialogDescription>
                {pendingSignInLink ? (
                  "Enter your email to complete sign-in."
                ) : (
                  <>
                    Accessing all the <Kbd>irv.sh</Kbd> features.
                  </>
                )}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit}>
              <FieldGroup>
                <Field>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="irving.dinh@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {error && <FieldError>{error}</FieldError>}
                </Field>

                <Field>
                  <Button type="submit" size="lg" disabled={loading || !email}>
                    {loading
                      ? "Sending..."
                      : pendingSignInLink
                        ? "Complete Sign-In"
                        : "Continue with Email"}
                  </Button>
                </Field>

                <FieldSeparator>or</FieldSeparator>

                <Field>
                  <Button
                    variant="outline"
                    type="button"
                    disabled={loading}
                    onClick={signInWithGoogle}
                  >
                    Continue with Google
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

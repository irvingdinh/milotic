import { Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth-provider.tsx";
import { Avatar, AvatarFallback } from "@/components/ui/avatar.tsx";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import { Field, FieldError, FieldGroup } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Kbd } from "@/components/ui/kbd.tsx";
import { Label } from "@/components/ui/label.tsx";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";

export const AppSidebarFooter = () => {
  const { user, initializing } = useAuth();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {initializing ? (
          <Skeleton className="h-12 w-full rounded-lg" />
        ) : user ? (
          <ProfileSidebarMenuButton />
        ) : (
          <LoginSidebarMenuButton />
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

const LoginSidebarMenuButton = () => {
  const { loading, pendingSignInLink, sendMagicLink, completePendingSignIn } =
    useAuth();

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (pendingSignInLink) setOpen(true);
  }, [pendingSignInLink]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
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
                {pendingSignInLink
                  ? "Enter your email to complete sign-in."
                  : (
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
                  <Button
                    type="submit"
                    size="lg"
                    disabled={loading || !email}
                  >
                    {loading
                      ? "Sending..."
                      : pendingSignInLink
                        ? "Complete Sign-In"
                        : "Continue with Email"}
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

const ProfileSidebarMenuButton = () => {
  const { user, userProfile, signOut } = useAuth();

  const displayName =
    userProfile?.displayName ?? user?.email?.split("@")[0] ?? "User";
  const email = user?.email ?? "";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size="lg"
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        >
          <Avatar className="h-8 w-8 rounded-lg">
            <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{displayName}</span>
            <span className="truncate text-xs">{email}</span>
          </div>
        </SidebarMenuButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
        side="top"
        align="end"
        sideOffset={4}
      >
        <DropdownMenuItem onClick={signOut}>
          <HugeiconsIcon icon={Logout01Icon} className="size-4" />
          Log Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

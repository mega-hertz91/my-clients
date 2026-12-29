"use client";

import { type JSX } from "react";
import { signOut, useSession } from "next-auth/react";
import { LogOut } from "lucide-react";
import { ThemeToggleButton } from "@/shared/components/theme-toggle";
import { Button } from "@/shared/ui";

export const Header = ({
  title,
  children,
}: {
  title: string;
  children?: JSX.Element | JSX.Element[];
}) => {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-20 border-b border-border/40 bg-background/85 p-4 backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <h1 className="truncate text-2xl font-semibold text-foreground">{title}</h1>

        <div className="flex shrink-0 items-center gap-1.5">
          <ThemeToggleButton />
          {session?.user && (
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer px-2"
              title="Выйти"
              aria-label="Выйти"
              onClick={(e) => {
                e.preventDefault();
                signOut({ callbackUrl: "/auth/sign-in" });
              }}
            >
              <LogOut className="size-4" strokeWidth="2" />
            </Button>
          )}
        </div>
      </div>

      {children}
    </header>
  );
};

export const ContentWrapper = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={className ? `px-4 py-5 ${className}` : "px-4 py-5"}>
    {children}
  </div>
);

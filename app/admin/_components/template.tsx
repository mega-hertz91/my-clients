"use client";

import { signOut } from "next-auth/react";

import { Button } from "@/shared/components/ui/button";
import { LogOut } from "lucide-react";

// TODO: move to shared/ui, use from layout admin.

/**
 * Header for the admin panel.
 * @param param0
 * @returns
 */
export const Header = ({
  title,
  description,
}: {
  title: string;
  description?: string;
}) => (
  <header className="mb-6 sticky top-0 bg-white/60 z-1000 p-4 backdrop-blur pr-6 relative">
    <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
    {description && (
      <p className="text-sm text-muted-foreground">{description}</p>
    )}
    <Button
      variant="outline"
      className="absolute top-4 right-4 px-2"
      title="Выйти"
      aria-label="Выйти"
      onClick={(e) => {
        e.preventDefault();
        // TODO: сделать на главную (лендинговую страницу) после выхода, а не на страницу входа.
        signOut({ callbackUrl: "/auth/sign-in" });
      }}
    >
      <LogOut strokeWidth="3" />
    </Button>
  </header>
);

// TODO: fixed max height for mobile, add scrollable content, add pull to refresh, add sticky header and footer.
/**
 * Content wrapper for the admin panel.
 * @param param0
 * @returns
 */
export const ContentWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="px-4 py-6">{children}</div>
);

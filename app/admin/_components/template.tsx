"use client";

import {  type JSX } from "react";
import { signOut, useSession } from "next-auth/react";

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
  children,
}: {
  title: string;
  children?: JSX.Element | JSX.Element[];
  }) => {

  const { data: session } = useSession();

  return (
    <header className="sticky top-0 bg-white/60 z-1000 p-4 backdrop-blur pr-6">
      <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
      {children}

      {session?.user && (
        <Button
          variant="outline"
          size="sm"
          className="absolute top-4 right-4 px-2 cursor-pointer"
          title="Выйти"
          aria-label="Выйти"
          onClick={(e) => {
            e.preventDefault();
            signOut({ callbackUrl: "/auth/sign-in" });
          }}
        >
          <LogOut strokeWidth="2" />
          {/*<span>{session.user.name}</span>*/}
        </Button>
      )}
    </header>
  )
};

// TODO: fixed max height for mobile, add scrollable content, add pull to refresh, add sticky header and footer.
/**
 * Content wrapper for the admin panel.
 * @param param0
 * @returns
 */
export const ContentWrapper = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={className ? `px-4 py-6 ${className}` : "px-4 py-6"}>
    {children}
  </div>
);

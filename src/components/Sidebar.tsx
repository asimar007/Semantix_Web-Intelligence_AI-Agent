"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bug, House, MessagesSquare } from "lucide-react";
import { GithubIcon, XIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Home", icon: House },
  { href: "/playground", label: "Playground", icon: MessagesSquare },
];

const resources = [
  {
    href: "https://github.com/asimar007/Semantix_Web-Intelligence_AI-Agent",
    label: "GitHub",
    icon: GithubIcon,
  },
  { href: "https://x.com/asim_ar007", label: "Asim on X", icon: XIcon },
];

const item =
  "flex items-center gap-3 rounded-xl px-3 py-2 text-graphite transition-colors hover:bg-ink/5 hover:text-ink";

// Left rail on desktop; a 3.5rem top bar on mobile (the playground's chat height relies on it).
export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-14 shrink-0 items-center gap-1 border-b bg-linen px-3 md:sticky md:top-0 md:h-dvh md:w-[260px] md:flex-col md:items-stretch md:gap-0 md:border-r md:border-b-0 md:p-3">
      <Link
        href="/"
        className="mr-auto flex items-center gap-2 px-2 md:mr-0 md:mb-6 md:py-2"
      >
        <Bug className="size-4 text-ink" aria-hidden="true" />
        <span className="text-lg font-medium text-ink">semantix</span>
      </Link>

      <nav aria-label="Main" className="flex gap-1 md:flex-col">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                item,
                "text-sm md:text-base",
                active &&
                  "bg-deep-teal text-white hover:bg-deep-teal hover:text-white"
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 hidden md:block">
        <p className="px-3 pb-2 text-xs text-graphite">Resources</p>
        {resources.map(({ href, label, icon: Icon }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={item}
          >
            <Icon className="size-4" />
            {label}
          </a>
        ))}
      </div>
    </aside>
  );
}

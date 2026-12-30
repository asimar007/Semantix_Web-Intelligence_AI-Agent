import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { NavMenu } from "./NavMenu";
import ThemeToggle from "../ThemeToggle";

// minimal: the playground header, with only the logo (linking home) and theme toggle.
const Navbar = ({ minimal = false }: { minimal?: boolean }) => {
  return (
    <nav className="fixed z-10 top-6 inset-x-4 h-14 sm:h-16 bg-background/50 backdrop-blur-sm border dark:border-slate-700/70 max-w-screen-xl mx-auto rounded-full">
      <div className="h-full flex items-center justify-between mx-auto px-4">
        {minimal ? (
          <Link href="/">
            <Logo />
          </Link>
        ) : (
          <Logo />
        )}

        {/* Desktop Menu */}
        {!minimal && <NavMenu className="hidden md:block" />}

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {!minimal && (
            // asChild renders one link styled as a button: a single tab stop,
            // and `hidden` removes it on mobile.
            <Button asChild className="hidden sm:inline-flex rounded-full">
              <Link href="/playground">Get Started</Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

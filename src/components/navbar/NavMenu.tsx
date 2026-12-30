const links = [
  ["#features", "Features"],
  ["#architecture", "Architecture"],
  ["#faq", "FAQ"],
];

export const NavMenu = (props: React.ComponentProps<"nav">) => (
  <nav {...props}>
    <ul className="flex items-center gap-6">
      {links.map(([href, label]) => (
        <li key={href}>
          <a
            href={href}
            className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  </nav>
);

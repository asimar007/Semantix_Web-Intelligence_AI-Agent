import { GithubIcon, XIcon } from "@/components/icons";

const Footer = () => {
  return (
    <footer className="flex items-center justify-between border-t py-6 text-sm text-graphite">
      <span>Built by Asim</span>
      <div className="flex items-center gap-4">
        <a
          href="https://x.com/asim_ar007"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Asim on X"
          className="transition-colors hover:text-ink"
        >
          <XIcon className="size-4" />
        </a>
        <a
          href="https://github.com/asimar007/Semantix_Web-Intelligence_AI-Agent"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Semantix on GitHub"
          className="transition-colors hover:text-ink"
        >
          <GithubIcon className="size-4" />
        </a>
      </div>
    </footer>
  );
};

export default Footer;

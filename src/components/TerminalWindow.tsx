import type { ReactNode } from "react";

interface TerminalWindowProps {
  title: string;
  command: string;
  children: ReactNode;
  typed?: boolean;
}

export default function TerminalWindow({ title, command, children, typed = false }: TerminalWindowProps) {
  return (
    <div className="terminal-glow rounded-xl border border-border overflow-hidden bg-surface">
      <div className="flex items-center gap-2 px-4 py-3 bg-surface-light border-b border-border">
        <div className="flex gap-2" aria-hidden="true">
          <span className="w-3 h-3 rounded-full bg-red/80" />
          <span className="w-3 h-3 rounded-full bg-yellow/80" />
          <span className="w-3 h-3 rounded-full bg-green/80" />
        </div>
        <span className="text-text-dim text-xs ml-2">{title}</span>
      </div>
      <div className="p-5 sm:p-8 leading-relaxed">
        <p className="mb-6">
          <span className="text-green" aria-hidden="true">❯</span>{" "}
          <span className={`text-cyan ${typed ? "typed" : ""}`}>{command}</span>
          {typed && <span className="cursor-blink text-green" aria-hidden="true">▋</span>}
        </p>
        {children}
      </div>
    </div>
  );
}

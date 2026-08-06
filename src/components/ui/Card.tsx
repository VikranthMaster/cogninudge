import { type HTMLAttributes } from "react";

export function Card({ className = "", children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`bg-card border border-border rounded-[14px] p-[22px] mb-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function SectionHead({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between mb-[22px]">
      <div>
        <h2 className="font-serif text-2xl text-text">{title}</h2>
        {subtitle && <p className="text-[13px] text-muted mt-[3px]">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

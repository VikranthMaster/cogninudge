type BadgeVariant = "green" | "amber" | "red" | "blue" | "purple";

const classes: Record<BadgeVariant, string> = {
  green: "bg-brand-light text-[#085041]",
  amber: "bg-amber-light text-[#633806]",
  red: "bg-accent-light text-[#712B13]",
  blue: "bg-blue-light text-[#0C447C]",
  purple: "bg-purple-light text-[#3C3489]",
};

export function Badge({
  variant = "green",
  children,
  className = "",
}: {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-[3px] rounded-xl text-xs font-medium ${classes[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

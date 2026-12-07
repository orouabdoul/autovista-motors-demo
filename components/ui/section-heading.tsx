import type { ReactNode } from "react";

export function SectionHeading({
  title,
  intro,
  action,
  tone = "dark",
  id,
  as: Tag = "h2",
}: {
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
  tone?: "dark" | "light";
  id?: string;
  as?: "h1" | "h2";
}) {
  const titleColor = tone === "light" ? "text-ivory" : "text-graphite";
  const introColor = tone === "light" ? "text-mist" : "text-steel";
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <Tag id={id} className={`display-md text-[clamp(1.9rem,3.6vw,3.1rem)] ${titleColor}`}>
          {title}
        </Tag>
        {intro && <p className={`mt-4 max-w-xl text-base leading-relaxed md:text-[17px] ${introColor}`}>{intro}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

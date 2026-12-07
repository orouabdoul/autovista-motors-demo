import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost-light" | "ghost-dark" | "outline-dark" | "outline-light" | "whatsapp";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-200 ease-[var(--ease-drive)] active:translate-y-px disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-copper text-graphite hover:bg-copper-strong hover:shadow-[0_10px_30px_-10px_rgb(217_121_54/0.7)]",
  secondary: "bg-graphite text-ivory hover:bg-anthracite",
  "ghost-light": "text-ivory hover:bg-white/8",
  "ghost-dark": "text-graphite hover:bg-graphite/6",
  "outline-dark": "border border-graphite/20 text-graphite hover:border-graphite hover:bg-graphite hover:text-ivory",
  "outline-light": "border border-ivory/25 text-ivory hover:border-ivory hover:bg-ivory hover:text-graphite",
  whatsapp: "bg-[#1f7a4d] text-white hover:bg-[#186640]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-6 text-[15px]",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  ...props
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props}>
      {icon}
      <span>{children}</span>
      {iconRight && <span className="transition-transform duration-200 group-hover/btn:translate-x-0.5">{iconRight}</span>}
    </Link>
  );
}

export function ExternalButtonLink({
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  ...props
}: CommonProps & ComponentProps<"a">) {
  return (
    <a className={buttonClasses(variant, size, className)} {...props}>
      {icon}
      <span>{children}</span>
      {iconRight}
    </a>
  );
}

export function Button({
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  type = "button",
  ...props
}: CommonProps & ComponentProps<"button">) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
      {icon}
      <span>{children}</span>
      {iconRight}
    </button>
  );
}

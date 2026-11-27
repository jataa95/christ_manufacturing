import type { ReactNode } from "react";

type Variant = "light" | "dark" | "ghost";

type Common = {
  children: string;
  variant?: Variant;
  className?: string;
  tabIndex?: number;
  icon?: "arrow" | "down";
};

type LinkProps = Common & { href: string; external?: boolean; type?: never; onClick?: () => void };
type ButtonProps = Common & { href?: never; external?: never; type?: "button" | "submit"; onClick?: () => void };

function Glyph({ icon }: { icon: "arrow" | "down" }) {
  return icon === "down" ? (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function Inner({ children, icon = "arrow" }: { children: string; icon?: "arrow" | "down" }): ReactNode {
  return (
    <>
      <span className="btn__label roll">
        <span data-text={children}>{children}</span>
      </span>
      <span className={`btn__icon btn__icon--${icon}`} aria-hidden="true">
        <Glyph icon={icon} />
        <Glyph icon={icon} />
      </span>
    </>
  );
}

/**
 * The site's one button: a pill whose label rolls on hover and whose arrow disc swaps its glyph.
 * Renders an <a> when given `href`, otherwise a <button>.
 */
export function Button(props: LinkProps | ButtonProps) {
  const { children, variant = "light", className = "", tabIndex, icon, onClick } = props;
  const cls = `btn btn--${variant} ${className}`;
  if (props.href !== undefined) {
    return (
      <a
        className={cls}
        href={props.href}
        tabIndex={tabIndex}
        onClick={onClick}
        {...(props.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <Inner icon={icon}>{children}</Inner>
      </a>
    );
  }
  return (
    <button className={cls} type={props.type ?? "button"} tabIndex={tabIndex} onClick={onClick}>
      <Inner icon={icon}>{children}</Inner>
    </button>
  );
}

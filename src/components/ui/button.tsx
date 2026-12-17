"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const styles: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-royal via-indigo to-violet text-white shadow-glow",
  secondary: "glass text-white hover:border-electric/40",
  ghost: "text-electric hover:bg-white/5",
};

export function Button({
  href,
  children,
  variant = "primary",
  className,
  magnetic = true,
  type = "button",
  onClick,
  disabled,
}: {
  href?: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  magnetic?: boolean;
  type?: ComponentProps<"button">["type"];
  onClick?: ComponentProps<"button">["onClick"];
  disabled?: boolean;
}) {
  const reduce = useReducedMotion();
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold tracking-wide transition duration-300",
    styles[variant],
    disabled && "opacity-50 pointer-events-none",
    className,
  );

  const motionProps = reduce || !magnetic
    ? {}
    : {
        whileHover: { scale: 1.03, y: -1 },
        whileTap: { scale: 0.98 },
      };

  if (href) {
    return (
      <motion.div {...motionProps} className="inline-block">
        <Link href={href} className={classes}>
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      {...motionProps}
    >
      {children}
    </motion.button>
  );
}

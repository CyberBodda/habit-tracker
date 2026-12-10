import type { ComponentProps } from "react"
import { twMerge } from "tailwind-merge"

type Variant = "primary" | "secondary" | "ghost"

type ButtonProps = {
  variant?: Variant
} & ComponentProps<"button">

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={twMerge(
        getVariantStyles(variant),
        "cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
    />
  )
}

function getVariantStyles(variant: Variant) {
  switch (variant) {
    case "primary":
      return "bg-ink text-white enabled:hover:bg-[#24355f]"
    case "secondary":
      return "bg-transparent text-ink ring-1 ring-inset ring-line enabled:hover:bg-ink/5"
    case "ghost":
      return "text-danger enabled:hover:bg-danger/10"
    default:
      throw new Error(`Invalid variant: ${variant satisfies never}`)
  }
}

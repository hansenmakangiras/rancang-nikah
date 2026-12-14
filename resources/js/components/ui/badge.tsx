import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        emerald:
          "rounded-full border-transparent bg-[#E6F0EB] px-2.5 py-0.5 text-[#0F5132] dark:bg-[#25372C] dark:text-[#D5E6DA]",
        gold:
          "rounded-full border-transparent bg-[#FFEFD7] px-2.5 py-0.5 text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]",
        maroon:
          "rounded-full border-transparent bg-[#FFEDEC] px-2.5 py-0.5 text-[#551E22] dark:bg-[#47292A] dark:text-[#F2C6C8]",
        success:
          "rounded-full border-transparent bg-[#DCFCE7] px-2.5 py-0.5 text-[#14532D] dark:bg-[#1E3526] dark:text-[#86EFAC]",
        muted:
          "rounded-full border-transparent bg-[#F5F2EC] px-2.5 py-0.5 text-[#4A4E4B] dark:bg-[#292D29] dark:text-[#D1D5D1]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }

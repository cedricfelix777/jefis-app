import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

export function buttonVariants({ variant, size, className }: any = {}) {
  return [variant, size, className].filter(Boolean).join(" ")
}

export function Button({ children, className, variant, size, asChild, ...props }: any) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      className={[buttonVariants({ variant, size }), className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </Comp>
  )
}
export default Button

import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Children, cloneElement, isValidElement, type ButtonHTMLAttributes, type ReactNode, type ReactElement } from "react"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border bg-background hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

function localizeChildren(node: ReactNode, tr: (text: string) => string): ReactNode {
  if (typeof node === "string") return tr(node)
  if (Array.isArray(node)) return Children.map(node, (child) => localizeChildren(child, tr))
  if (isValidElement<{ children?: ReactNode }>(node) && node.props.children !== undefined) {
    return cloneElement(node as ReactElement<{ children?: ReactNode }>, {}, localizeChildren(node.props.children, tr))
  }
  return node
}

export function Button({ className, variant, size, asChild = false, children, "aria-label": ariaLabel, title, ...props }: ButtonProps) {
  const { tr } = useI18n()
  const Component = asChild ? Slot : "button"
  return <Component aria-label={typeof ariaLabel === "string" ? tr(ariaLabel) : ariaLabel} title={typeof title === "string" ? tr(title) : title} className={cn(buttonVariants({ variant, size, className }))} {...props}>{localizeChildren(children, tr)}</Component>
}

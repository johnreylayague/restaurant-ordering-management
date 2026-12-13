"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  LuCircleCheck,
  LuInfo,
  LuLoaderCircle,
  LuOctagonAlert,
  LuTriangleAlert,
} from "react-icons/lu"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      closeButton
      icons={{
        success: (
          <LuCircleCheck
            className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
        ),
        info: (
          <LuInfo
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
        ),
        warning: (
          <LuTriangleAlert
            className="size-4 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
        ),
        error: (
          <LuOctagonAlert
            className="size-4 shrink-0 text-destructive"
            aria-hidden="true"
          />
        ),
        loading: (
          <LuLoaderCircle
            className="size-4 shrink-0 animate-spin text-primary"
            aria-hidden="true"
          />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--card)",
          "--normal-text": "var(--card-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast group-[.toaster]:rounded-xl group-[.toaster]:border group-[.toaster]:border-border group-[.toaster]:bg-card group-[.toaster]:text-card-foreground group-[.toaster]:shadow-lg group-[.toaster]:px-4 group-[.toaster]:py-3",
          title: "text-sm font-semibold text-foreground",
          description: "text-xs text-muted-foreground",
          success:
            "group-[.toaster]:border-emerald-500/35 group-[.toaster]:bg-card",
          error:
            "group-[.toaster]:border-destructive/40 group-[.toaster]:bg-card",
          warning:
            "group-[.toaster]:border-amber-500/35 group-[.toaster]:bg-card",
          info: "group-[.toaster]:border-primary/35 group-[.toaster]:bg-card",
          actionButton:
            "bg-primary text-primary-foreground font-medium text-xs px-2.5 py-1 rounded-md hover:bg-primary/90",
          cancelButton:
            "bg-muted text-muted-foreground font-medium text-xs px-2.5 py-1 rounded-md hover:bg-muted/80",
          closeButton:
            "bg-card text-muted-foreground border-border hover:text-foreground hover:bg-muted",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }

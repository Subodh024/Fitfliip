import * as React from "react"
import { motion } from "framer-motion"
import { Moon, Sun, Monitor } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { AnimatedButton } from "./animated-button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  const themes = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
  ] as const

  const currentTheme = themes.find(t => t.value === theme) || themes[0]

  return (
    <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50 backdrop-blur-sm border border-border/50">
      {themes.map((themeOption) => {
        const Icon = themeOption.icon
        const isActive = theme === themeOption.value
        
        return (
          <AnimatedButton
            key={themeOption.value}
            variant={isActive ? "default" : "ghost"}
            size="sm"
            onClick={() => setTheme(themeOption.value as any)}
            className={cn(
              "relative h-8 w-8 p-0",
              isActive && "shadow-lg"
            )}
            aria-label={`Switch to ${themeOption.label} theme`}
          >
            <motion.div
              initial={false}
              animate={{ 
                scale: isActive ? 1.1 : 1,
                rotate: isActive ? 360 : 0
              }}
              transition={{ duration: 0.3 }}
            >
              <Icon className="h-4 w-4" />
            </motion.div>
            
            {/* Active indicator */}
            {isActive && (
              <motion.div
                className="absolute inset-0 rounded-md bg-primary/20"
                layoutId="theme-indicator"
                transition={{ duration: 0.2 }}
              />
            )}
          </AnimatedButton>
        )
      })}
    </div>
  )
}

function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

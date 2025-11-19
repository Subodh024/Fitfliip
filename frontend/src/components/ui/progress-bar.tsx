import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  showPercentage?: boolean
  animated?: boolean
  color?: 'primary' | 'success' | 'warning' | 'error'
  size?: 'sm' | 'md' | 'lg'
}

const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
  ({ 
    className, 
    value, 
    max = 100, 
    showPercentage = true, 
    animated = true,
    color = 'primary',
    size = 'md',
    ...props 
  }, ref) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

    const colorClasses = {
      primary: "bg-gradient-to-r from-primary to-primary/80",
      success: "bg-gradient-to-r from-green-500 to-green-400",
      warning: "bg-gradient-to-r from-yellow-500 to-yellow-400", 
      error: "bg-gradient-to-r from-red-500 to-red-400",
    }

    const sizeClasses = {
      sm: "h-2",
      md: "h-3",
      lg: "h-4",
    }

    return (
      <div
        ref={ref}
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-muted/50",
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {/* Background glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-50" />
        
        {/* Progress bar */}
        <motion.div
          className={cn(
            "relative h-full rounded-full shadow-lg",
            colorClasses[color]
          )}
          initial={{ width: 0 }}
          animate={{ width: animated ? `${percentage}%` : `${percentage}%` }}
          transition={{ 
            duration: animated ? 0.8 : 0,
            ease: "easeOut",
            delay: animated ? 0.2 : 0
          }}
        >
          {/* Shimmer effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
              delay: 0.5
            }}
          />
        </motion.div>

        {/* Percentage text */}
        {showPercentage && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center text-xs font-medium text-foreground/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {Math.round(percentage)}%
          </motion.div>
        )}
      </div>
    )
  }
)
ProgressBar.displayName = "ProgressBar"

export { ProgressBar }

import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  hover?: boolean
  glow?: boolean
  blur?: 'sm' | 'md' | 'lg'
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, children, hover = true, glow = false, blur = 'md', ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        className={cn(
          "relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md",
          "shadow-xl shadow-black/10",
          hover && "hover:bg-white/20 hover:shadow-2xl hover:shadow-black/20",
          glow && "shadow-2xl shadow-primary/20",
          blur === 'sm' && "backdrop-blur-sm",
          blur === 'md' && "backdrop-blur-md", 
          blur === 'lg' && "backdrop-blur-lg",
          "transition-all duration-300 ease-out",
          className
        )}
        whileHover={hover ? { scale: 1.02, y: -2 } : {}}
        whileTap={hover ? { scale: 0.98 } : {}}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        {...props}
      >
        {/* Glass effect overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent pointer-events-none" />
        
        {/* Content */}
        <div className="relative z-10">
          {children}
        </div>
      </motion.div>
    )
  }
)
GlassCard.displayName = "GlassCard"

export { GlassCard }

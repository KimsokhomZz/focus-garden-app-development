import * as React from "react";

import { cn } from "./utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        data-slot="input"
        className={cn(
          "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border border-gray-300 px-3 py-1 text-base bg-input-background transition-[color,box-shadow,border-color] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm enhanced-input",
          "hover:border-gray-400 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-ring",
          "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
          "sm:h-10 sm:px-4 sm:py-2", // Better mobile touch targets
          // High contrast styles
          "high-contrast:border-2 high-contrast:border-border high-contrast:font-semibold",
          "high-contrast:focus:border-ring high-contrast:focus:ring-4 high-contrast:focus:ring-ring",
          // Large text styles
          "large-text:text-lg large-text:px-4 large-text:py-3 large-text:h-12",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

export { Input };

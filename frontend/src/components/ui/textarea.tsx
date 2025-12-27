import * as React from "react";

import { cn } from "./utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        data-slot="textarea"
        className={cn(
          "resize-none border-input placeholder:text-muted-foreground hover:border-gray-400 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border border-gray-300 bg-input-background px-3 py-2 text-base transition-[color,box-shadow,border-color] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm enhanced-input enhanced-textarea focus-ring",
          "sm:min-h-20 sm:px-4 sm:py-3", // Better mobile touch targets and sizing
          // High contrast styles
          "high-contrast:border-2 high-contrast:border-border high-contrast:font-semibold",
          "high-contrast:focus:border-ring high-contrast:focus:ring-4 high-contrast:focus:ring-ring",
          // Large text styles
          "large-text:text-lg large-text:px-4 large-text:py-3 large-text:min-h-24",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";

export { Textarea };

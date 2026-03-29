import * as React from "react";
import { cn } from "@/lib/utils";

const RadioGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
  value?: string;
  onValueChange?: (value: string) => void;
}>(({ className, value, onValueChange, children, ...props }, ref) => {
  return (
    <div ref={ref} className={cn("grid gap-3", className)} {...props}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<any>, {
            checked: child.props.value === value,
            onChange: () => onValueChange?.(child.props.value),
          });
        }
        return child;
      })}
    </div>
  );
});
RadioGroup.displayName = "RadioGroup";

const RadioGroupItem = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
}>(({ className, label, checked, onChange, value, ...props }, ref) => {
  return (
    <label
      className={cn(
        "flex items-center space-x-3 rounded-lg border-2 p-4 cursor-pointer transition-all duration-200",
        checked ? "border-primary bg-primary/5" : "border-muted hover:border-primary/50 bg-card",
        className
      )}
    >
      <div className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all",
        checked ? "border-primary text-primary" : "border-primary/50 text-transparent"
      )}>
        <div className={cn("h-2.5 w-2.5 rounded-full bg-current transition-transform duration-200", checked ? "scale-100" : "scale-0")} />
      </div>
      <input
        type="radio"
        ref={ref}
        className="sr-only"
        value={value}
        checked={checked}
        onChange={onChange}
        {...props}
      />
      <span className="font-medium text-foreground">{label}</span>
    </label>
  );
});
RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem };

import React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { X, ChevronDown } from "lucide-react";

export function cn(...inputs: Array<string | undefined | null | false>) {
  return inputs.filter(Boolean).join(" ");
}

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "cyber" | "emerald" | "crimson" | "ghost" | "outline" | "amber";
    size?: "sm" | "md" | "lg";
  }
> = ({ className, variant = "cyber", size = "md", children, ...props }) => {
  const palette: Record<string, string> = {
    cyber:
      "bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/20 hover:brightness-110",
    emerald:
      "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20 hover:brightness-110",
    crimson:
      "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/20 hover:brightness-110",
    amber:
      "bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-bold shadow-lg shadow-amber-500/20 hover:brightness-110",
    outline:
      "border border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-sky-400/60 hover:text-sky-300",
    ghost: "bg-transparent text-slate-300 hover:bg-slate-800/60 hover:text-white",
  };
  const dims: Record<string, string> = {
    sm: "px-3 py-1.5 text-xs rounded-lg",
    md: "px-4 py-2 text-sm rounded-xl",
    lg: "px-6 py-3 text-base rounded-2xl",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-all active:scale-95 disabled:opacity-40",
        palette[variant],
        dims[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: "cyan" | "purple" | "emerald" | "amber" | "rose" | "slate";
  className?: string;
}> = ({ children, tone = "cyan", className }) => {
  const styles: Record<string, string> = {
    cyan: "bg-sky-500/15 text-sky-300 border-sky-500/35",
    purple: "bg-purple-500/15 text-purple-300 border-purple-500/35",
    emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
    amber: "bg-amber-500/15 text-amber-300 border-amber-500/35",
    rose: "bg-rose-500/15 text-rose-300 border-rose-500/35",
    slate: "bg-slate-800 text-slate-300 border-slate-700",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide",
        styles[tone],
        className
      )}
    >
      {children}
    </span>
  );
};

export const Progress: React.FC<{
  value: number;
  indicatorColor?: string;
  className?: string;
}> = ({ value, indicatorColor = "linear-gradient(90deg,#38bdf8,#818cf8,#10b981)", className }) => (
  <ProgressPrimitive.Root
    value={value}
    className={cn("relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90", className)}
  >
    <ProgressPrimitive.Indicator
      className="h-full w-full transition-transform duration-500 ease-out"
      style={{
        transform: `translateX(-${100 - Math.min(100, Math.max(0, value))}%)`,
        background: indicatorColor,
      }}
    />
  </ProgressPrimitive.Root>
);

export const Tabs = TabsPrimitive.Root;
export const TabsList: React.FC<React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>> = ({
  className,
  ...props
}) => (
  <TabsPrimitive.List
    className={cn(
      "inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5",
      className
    )}
    {...props}
  />
);

export const TabsTrigger: React.FC<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
> = ({ className, ...props }) => (
  <TabsPrimitive.Trigger
    className={cn(
      "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold text-slate-400 transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-sky-500/25 data-[state=active]:to-indigo-500/25 data-[state=active]:text-sky-300 data-[state=active]:border data-[state=active]:border-sky-500/40",
      className
    )}
    {...props}
  />
);

export const TabsContent = TabsPrimitive.Content;

export const Accordion = AccordionPrimitive.Root;
export const AccordionItem: React.FC<
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
> = ({ className, ...props }) => (
  <AccordionPrimitive.Item
    className={cn("rounded-xl border border-slate-800/90 bg-slate-900/50 mb-2 overflow-hidden", className)}
    {...props}
  />
);

export const AccordionTrigger: React.FC<
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
> = ({ className, children, ...props }) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      className={cn(
        "flex flex-1 items-center justify-between px-4 py-3 text-left text-sm font-bold text-slate-200 hover:bg-slate-800/50 transition-all [&[data-state=open]>svg]:rotate-180",
        className
      )}
      {...props}
    >
      {children}
      <ChevronDown className="h-4 w-4 shrink-0 text-sky-400 transition-transform duration-200" />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
);

export const AccordionContent: React.FC<
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
> = ({ className, children, ...props }) => (
  <AccordionPrimitive.Content
    className={cn("px-4 pb-4 pt-1 text-sm text-slate-300 border-t border-slate-800/60", className)}
    {...props}
  >
    {children}
  </AccordionPrimitive.Content>
);

export const CyberDrawer: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ open, onOpenChange, title, subtitle, children }) => (
  <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
      <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-sky-500/30 bg-slate-950/95 p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-4">
          <div>
            <DialogPrimitive.Title className="text-xl font-extrabold text-white">
              {title}
            </DialogPrimitive.Title>
            {subtitle && (
              <DialogPrimitive.Description className="text-xs text-slate-400 mt-1">
                {subtitle}
              </DialogPrimitive.Description>
            )}
          </div>
          <DialogPrimitive.Close className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        </div>
        <div className="flex-1 overflow-y-auto pr-1">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

export const CyberModal: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onOpenChange, title, children }) => (
  <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md" />
      <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-sky-500/35 bg-slate-950 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <DialogPrimitive.Title className="text-lg font-extrabold text-white">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Close className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        </div>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

export const CyberSlider: React.FC<{
  value: number[];
  onValueChange: (val: number[]) => void;
  min: number;
  max: number;
  step?: number;
}> = ({ value, onValueChange, min, max, step = 1 }) => (
  <SliderPrimitive.Root
    value={value}
    onValueChange={onValueChange}
    min={min}
    max={max}
    step={step}
    className="relative flex w-full touch-none select-none items-center py-2"
  >
    <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-slate-800">
      <SliderPrimitive.Range className="absolute h-full bg-gradient-to-r from-sky-400 to-indigo-500" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb className="block h-4 w-4 rounded-full border-2 border-sky-300 bg-slate-950 shadow cursor-pointer focus:outline-none" />
  </SliderPrimitive.Root>
);

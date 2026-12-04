import type { ButtonProps } from "../src/components/ui/button";

// Presentation samples only: no production page, provider, handler or data is mounted.
// Keep dashboard's exact caller override here, including its hover color.
export const amber = "rounded-full bg-[#D89A3D] text-[#4A2A1F] hover:bg-[#F3D3B3]";
export const cream = "bg-[#FBF5EE] text-[#4A2A1F] hover:bg-[#F3D3B3]";

type ButtonCase = {
  id: string;
  variant?: ButtonProps["variant"];
  className?: string;
  surface?: string;
  native?: boolean;
};

export const cases: ButtonCase[] = [
  ...(["default", "destructive", "outline", "secondary", "ghost", "link"] as const)
    .map((variant) => ({ id: variant, variant })),
  { id: "amber-light", className: amber },
  { id: "cream-light", className: cream },
  { id: "amber-dashboard", className: amber, surface: "hero-wash text-[#FBF5EE]" },
  { id: "cream-dashboard", className: cream, surface: "hero-wash text-[#FBF5EE]" },
  { id: "amber-luxury", className: amber, surface: "lux-hero text-[#FBF5EE]" },
  { id: "cream-luxury", className: cream, surface: "lux-hero text-[#FBF5EE]" },
  // Shell uses a native icon button, not the shared Button. Preserve that distinction.
  {
    id: "shell-menu",
    native: true,
    surface: "lux-sidebar text-sidebar-foreground",
    className: "flex h-10 w-10 items-center justify-center rounded-full text-[#FBF5EE] hover:bg-white/10",
  },
];

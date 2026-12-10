import {
  CircleDashed,
  Cog,
  Cable,
  Gauge,
  Waves,
  Wrench,
  Zap,
  Package,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  pumps: Waves,
  valves: Gauge,
  motors: Cog,
  bearings: CircleDashed,
  "pipes-fittings": Wrench,
  electrical: Cable,
  dg: Zap,
};

export function categoryIcon(categoryId: string | undefined): LucideIcon {
  return (categoryId && ICONS[categoryId]) || Package;
}

import {
  IconBarbell,
  IconCode,
  IconBook,
  IconSalad,
  IconMoon,
  IconBriefcase,
  IconRun,
  IconBrain,
  IconCoffee,
  IconMusic,
  IconPencil,
  IconHeart,
  IconDroplet,
  IconLeaf,
  IconSun,
  IconTarget,
  IconFlame,
  IconYoga,
  IconBike,
  IconWalk,
  IconCircle,
  type Icon as TablerIcon,
} from "@tabler/icons-react";

const MAP: Record<string, TablerIcon> = {
  barbell: IconBarbell,
  code: IconCode,
  book: IconBook,
  salad: IconSalad,
  moon: IconMoon,
  briefcase: IconBriefcase,
  run: IconRun,
  brain: IconBrain,
  coffee: IconCoffee,
  music: IconMusic,
  pencil: IconPencil,
  heart: IconHeart,
  droplet: IconDroplet,
  leaf: IconLeaf,
  sun: IconSun,
  target: IconTarget,
  flame: IconFlame,
  yoga: IconYoga,
  bike: IconBike,
  walk: IconWalk,
};

export function HabitIcon({
  name,
  size = 18,
  className,
  stroke = 1.75,
}: {
  name: string;
  size?: number;
  className?: string;
  stroke?: number;
}) {
  const I = MAP[name] ?? IconCircle;
  return <I size={size} stroke={stroke} className={className} />;
}
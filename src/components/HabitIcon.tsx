import type { Icon as TablerIcon } from "@tabler/icons-react";
import IconBarbell from "@tabler/icons-react/dist/esm/icons/IconBarbell.mjs";
import IconCode from "@tabler/icons-react/dist/esm/icons/IconCode.mjs";
import IconBook from "@tabler/icons-react/dist/esm/icons/IconBook.mjs";
import IconSalad from "@tabler/icons-react/dist/esm/icons/IconSalad.mjs";
import IconMoon from "@tabler/icons-react/dist/esm/icons/IconMoon.mjs";
import IconBriefcase from "@tabler/icons-react/dist/esm/icons/IconBriefcase.mjs";
import IconRun from "@tabler/icons-react/dist/esm/icons/IconRun.mjs";
import IconBrain from "@tabler/icons-react/dist/esm/icons/IconBrain.mjs";
import IconCoffee from "@tabler/icons-react/dist/esm/icons/IconCoffee.mjs";
import IconMusic from "@tabler/icons-react/dist/esm/icons/IconMusic.mjs";
import IconPencil from "@tabler/icons-react/dist/esm/icons/IconPencil.mjs";
import IconHeart from "@tabler/icons-react/dist/esm/icons/IconHeart.mjs";
import IconDroplet from "@tabler/icons-react/dist/esm/icons/IconDroplet.mjs";
import IconLeaf from "@tabler/icons-react/dist/esm/icons/IconLeaf.mjs";
import IconSun from "@tabler/icons-react/dist/esm/icons/IconSun.mjs";
import IconTarget from "@tabler/icons-react/dist/esm/icons/IconTarget.mjs";
import IconFlame from "@tabler/icons-react/dist/esm/icons/IconFlame.mjs";
import IconYoga from "@tabler/icons-react/dist/esm/icons/IconYoga.mjs";
import IconBike from "@tabler/icons-react/dist/esm/icons/IconBike.mjs";
import IconWalk from "@tabler/icons-react/dist/esm/icons/IconWalk.mjs";
import IconCircle from "@tabler/icons-react/dist/esm/icons/IconCircle.mjs";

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
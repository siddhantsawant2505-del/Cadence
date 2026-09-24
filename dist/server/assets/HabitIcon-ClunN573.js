import { jsx } from "react/jsx-runtime";
import { IconWalk, IconBike, IconYoga, IconFlame, IconTarget, IconSun, IconLeaf, IconDroplet, IconHeart, IconPencil, IconMusic, IconCoffee, IconBrain, IconRun, IconBriefcase, IconMoon, IconSalad, IconBook, IconCode, IconBarbell, IconCircle } from "@tabler/icons-react";
const MAP = {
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
  walk: IconWalk
};
function HabitIcon({
  name,
  size = 18,
  className,
  stroke = 1.75
}) {
  const I = MAP[name] ?? IconCircle;
  return /* @__PURE__ */ jsx(I, { size, stroke, className });
}
export {
  HabitIcon as H
};

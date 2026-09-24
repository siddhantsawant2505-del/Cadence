import { jsxs, jsx } from "react/jsx-runtime";
function PageShell({ title, eyebrow, action, children }) {
  return /* @__PURE__ */ jsxs("div", { className: "max-w-6xl mx-auto px-5 md:px-10 py-8 md:py-12", children: [
    /* @__PURE__ */ jsxs("header", { className: "flex items-end justify-between gap-4 mb-8 md:mb-10", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        eyebrow && /* @__PURE__ */ jsx("div", { className: "text-[11px] uppercase tracking-[0.22em] text-foreground/40 mb-2", children: eyebrow }),
        /* @__PURE__ */ jsx("h1", { className: "font-serif text-4xl md:text-5xl text-cream leading-none", children: title })
      ] }),
      action
    ] }),
    children
  ] });
}
export {
  PageShell as P
};

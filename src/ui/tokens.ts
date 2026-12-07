// Shared design tokens. Components import from here so they look right
// even before you port these values into your MUI theme.
export const tokens = {
  // Mirrors theme.ts so every module (orders / warehouse / accounting) shares one look.
  canvas: "#F5F5F0", // background.default
  ink: "#103B37", // primary.dark – sidebar gradient end
  inkRaised: "#174F4A", // primary.main – sidebar gradient start
  brand: "#174F4A", // primary.main
  brandSoft: "#E1EEEB", // light tint of primary
  accent: "#D5A44C", // secondary.main – ONLY main action + selection
  accentHover: "#E6C47F", // secondary.light
  accentInk: "#263633", // secondary.contrastText
  free: "#218568", // success.main
  freeSoft: "#DDF3E9", // success.light
  busy: "#C45B55", // error.main
  busySoft: "#FCE8E6", // error.light
  surface: "#FFFFFF",
  border: "#DDE2E0", // grey.200
  text: "#263633", // text.primary
  textMuted: "#5F6F6B", // slightly darker than text.secondary for small-text contrast
} as const;
 
const faNumber = new Intl.NumberFormat("fa-IR");
export const fa = (value: number) => faNumber.format(Math.round(value));
export const formatPrice = (value: number) => `${fa(value)} تومان`;
 
export const calm = {
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
    "&:active": { transform: "none" },
  },
};
 
export const focusRing = {
  "&:focus-visible": {
    outline: `2px solid ${tokens.accent}`,
    outlineOffset: "2px",
  },
};
 
export const thinScroll = (thumb: string) => ({
  scrollbarWidth: "thin" as const,
  scrollbarColor: `${thumb} transparent`,
  "&::-webkit-scrollbar": { width: 5, height: 5 },
  "&::-webkit-scrollbar-thumb": { background: thumb, borderRadius: 10 },
  "&::-webkit-scrollbar-track": { background: "transparent" },
});
 
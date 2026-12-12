export interface HeroScreen {
  /** WebP copy of a real app screenshot, served from /public/hero/screens */
  src: string;
  app: string;
  screen: string;
}

/**
 * Screens shown on the 3D phone in the hero.
 * Tall captures are scrolled inside the phone; add a file to
 * public/hero/screens and an entry here to show another one.
 */
export const heroScreens: HeroScreen[] = [
  { src: "/hero/screens/cacti-home-feed.webp", app: "Project Cacti", screen: "Home feed" },
  { src: "/hero/screens/parkspot-parking-list.webp", app: "ParkSpot", screen: "Nearby parking" },
  { src: "/hero/screens/cacti-recipe-detail.webp", app: "Project Cacti", screen: "Recipe detail" },
  { src: "/hero/screens/parkspot-parking-details.webp", app: "ParkSpot", screen: "Parking details" },
  { src: "/hero/screens/cacti-cooking-mode.webp", app: "Project Cacti", screen: "Cooking mode" },
];

/**
 * The scroll tour (wide screens). The hero is pinned while the page scrolls
 * through it; every value below is a fraction of that scroll, 0 to 1.
 */
export interface TourSegment {
  /** Index into heroScreens. */
  screen: number;
  /** The screen is on the phone between these two points. */
  from: number;
  to: number;
  /** The capture scrolls from its top to its bottom between these two. */
  scrollFrom: number;
  scrollTo: number;
}

export const tourSegments: TourSegment[] = [
  { screen: 0, from: 0, to: 0.34, scrollFrom: 0.1, scrollTo: 0.32 },
  { screen: 2, from: 0.34, to: 0.56, scrollFrom: 0.36, scrollTo: 0.47 },
  { screen: 1, from: 0.56, to: 0.78, scrollFrom: 0.66, scrollTo: 0.76 },
  { screen: 3, from: 0.78, to: 1.01, scrollFrom: 0.8, scrollTo: 0.96 },
];

/** The phone makes one full turn here; the app changes while its back is to the camera. */
export const tourSpin = { from: 0.48, to: 0.64 };

/** When each text panel fades in and out. */
export interface TourPanelWindow {
  in: [number, number];
  out: [number, number];
  /** Where the progress buttons scroll to. */
  anchor: number;
}

export const tourPanels: TourPanelWindow[] = [
  { in: [-1, -0.5], out: [0.08, 0.14], anchor: 0 },
  { in: [0.14, 0.2], out: [0.45, 0.51], anchor: 0.26 },
  { in: [0.6, 0.66], out: [1.5, 2], anchor: 0.74 },
];

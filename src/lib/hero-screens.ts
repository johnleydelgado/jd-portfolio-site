export interface HeroScreen {
  /** WebP copy of a real app screenshot, served from /public/hero/screens */
  src: string;
  app: string;
  screen: string;
}

/**
 * Screens shown on the 3D phone in the hero, in order.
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

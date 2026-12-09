/**
 * Placeholder imagery until real supplier photos are uploaded through the admin.
 *
 *  - `cutouts`: product photos from Unsplash (free licence) with the background removed, stored in
 *    /public/sample. Used for sample products, category tiles and the hero. They show the kind of
 *    product, not the exact item sold.
 *  - `photos`: lifestyle shots loaded from Unsplash's CDN for banners.
 *    Find any of them at https://unsplash.com/photos/<id-after-"photo-">.
 */
const u = (id: string) => `https://images.unsplash.com/${id}`;
const c = (name: string) => `/sample/${name}.webp`;

export const cutouts = {
  heroHeadphones: c("hero-headphones"),
  laptopStand: c("laptop-stand"),
  keyboardMouseCombo: c("keyboard-mouse-combo"),
  ergonomicMouse: c("ergonomic-mouse"),
  compactKeyboard: c("compact-keyboard"),
  headphones: c("headphones-white"),
  webcam: c("webcam"),
  usbCHub: c("usb-c-hub"),
  miniUps: c("mini-ups"),
  powerBanks: c("power-banks"),
  portableSsd: c("portable-ssd"),
  deskLamp: c("desk-lamp"),
} as const;

export const photos = {
  ups: u("photo-1736516434209-51ece1006788"),
  workerHeadphones: u("photo-1618424581570-fa7eb30f3766"),
  workerVideoCall: u("photo-1758521541657-fd70465a5c54"),
} as const;

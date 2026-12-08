/**
 * Placeholder photography from Unsplash (free for commercial use under the Unsplash License).
 * Used for the hero, category tiles, lifestyle banners and SAMPLE products until real supplier
 * photos are uploaded through the admin. Never present these as photos of the exact item sold.
 * Find any photo at https://unsplash.com/photos/<id-after-"photo-">.
 */
const u = (id: string) => `https://images.unsplash.com/${id}`;

export const photos = {
  heroDesk: u("photo-1510519138101-570d1dca3d66"),

  catWorkspace: u("photo-1623251606108-512c7c4a3507"),
  catAudio: u("photo-1583394838336-acd977736f90"),
  catConnectivity: u("photo-1616578273577-5d54546f4dec"),
  catPower: u("photo-1596207891316-23851be3cc20"),
  catStorage: u("photo-1725085815038-279c8139c8a4"),
  catLifestyle: u("photo-1526040652367-ac003a0475fe"),

  stand: u("photo-1629317480872-45e07211ffd4"),
  combo: u("photo-1677245359931-0bd5993ad965"),
  mouse: u("photo-1602726428221-9af5b227ed5d"),
  mat: u("photo-1584727151652-d09b17ebf23f"),
  headset: u("photo-1553775282-20af80779df7"),
  webcam: u("photo-1623949556303-b0d17d198863"),
  hub: u("photo-1616578273461-3a99ce422de6"),
  hdmi: u("photo-1760462788271-2909bf082437"),
  ups: u("photo-1736516434209-51ece1006788"),
  powerBank: u("photo-1585995603413-eb35b5f4a50b"),
  ssd: u("photo-1577538926210-fc6cc624fde2"),
  lamp: u("photo-1570974802254-4b0ad1a755f5"),

  workerHeadphones: u("photo-1618424581570-fa7eb30f3766"),
  workerVideoCall: u("photo-1758521541657-fd70465a5c54"),
  workerSmiling: u("photo-1612299273045-362a39972259"),
} as const;

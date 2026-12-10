// The shop's public Instagram account. Posts are shown with Instagram's own embed,
// so the photos and videos always come from the account itself.
// To change what the "Our work" page shows, edit this list: the path is the part of
// the post's URL after instagram.com/ (for example "p/DgPF5-CAEJU" or "reel/Dgre6rSKWBS").

export const INSTAGRAM_HANDLE = "zerkalo_dushanbe_tj";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

export const INSTAGRAM_POSTS: readonly string[] = [
  // Photos, newest first
  "p/DgPF5-CAEJU",
  "p/DfoaBfmkcKi",
  "p/DfXRlWhjQrF",
  "p/DfFsfrqRQWU",
  "p/DWfw9XpCOFZ",
  // Videos, newest first
  "reel/Dgre6rSKWBS",
  "reel/Dgo5ooRKmPa",
  "reel/Df469hXArWb",
  "reel/Df401Hpgg6u",
  "reel/DfoSj5_gR5n",
  "reel/DMXuMoNthoe",
  "reel/DMV5g_6ArMZ",
];

export const instagramEmbedUrl = (path: string) => `https://www.instagram.com/${path}/embed/`;

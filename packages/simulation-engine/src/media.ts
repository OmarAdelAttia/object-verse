import type { Statement } from './statement.ts';

/**
 * A media player, the second situation of the polymorphism lesson. Its playlist holds `Media`, and
 * the player calls `play()` on each item without asking what it is. `Media` writes a `play` of its
 * own, which a song inherits and the others override. The radio is a kind that the learner adds
 * later, without changing the player.
 */
export const MEDIA_ITEMS = ['song', 'film', 'podcast', 'radio'] as const;
export type MediaItem = (typeof MEDIA_ITEMS)[number];

/** The items in the playlist before the learner adds the radio. */
export const FIRST_ITEMS = ['song', 'film', 'podcast'] as const;

/** A class of the player: the base class `Media` or the class of an item. */
export type MediaKind = 'media' | MediaItem;

/** The classes as the program of the lesson names them. */
export const MEDIA_CLASSES: Readonly<Record<MediaKind, string>> = {
  media: 'Media',
  song: 'Song',
  film: 'Film',
  podcast: 'Podcast',
  radio: 'Radio',
};

/** What a `play` method does. */
export type PlayWay = 'start' | 'subtitles' | 'resume' | 'live';

/** How each class writes `play` itself, or `null` for a class that inherits it from `Media`. */
export const PLAY_WAY: Readonly<Record<MediaKind, PlayWay | null>> = {
  media: 'start',
  song: null,
  film: 'subtitles',
  podcast: 'resume',
  radio: 'live',
};

/** What `play` returns in the program of the lesson, word for word in Python and TypeScript. */
export const PLAY_RETURNS: Readonly<Record<PlayWay, string>> = {
  start: 'plays from the start',
  subtitles: 'plays with subtitles',
  resume: 'continues where you stopped',
  live: 'joins the live broadcast',
};

export interface PlayCall {
  /** The classes in which the call looked for `play`, from the class of the item up. */
  readonly searched: readonly MediaKind[];
  /** The class whose `play` ran. */
  readonly ran: MediaKind;
  /** The class whose `play` did not run, because the class of the item overrides it. */
  readonly overridden: MediaKind | null;
  readonly way: PlayWay;
}

/** What `play()` does for an item: its own method, or the one of `Media` that it inherits. */
export function playCall(item: MediaItem): PlayCall {
  const own = PLAY_WAY[item];
  if (own) return { searched: [item], ran: item, overridden: 'media', way: own };
  return { searched: [item, 'media'], ran: 'media', overridden: null, way: 'start' };
}

/** The line that plays an item, such as `podcast.play()`. */
export const playStatement = (item: MediaItem): Statement => ({
  kind: 'call',
  name: item,
  method: 'play',
  values: [],
});

import type { FactoryCommand } from '@objectverse/simulation-engine';
import { fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { carSimulation } from '@/features/lessons/classes-and-objects/session.ts';
import { LocalProgressRepository } from '@/services/progressRepository.ts';
import { JsonStorage } from '@/services/storage.ts';
import { createLessonSession } from '@/stores/createLessonSession.ts';
import { createTransferStore } from '@/stores/createTransferStore.ts';
import { PREFERENCES_KEY, usePreferences } from '@/stores/preferences.ts';

const build: FactoryCommand = { type: 'manufacture' };

/**
 * A browser with two tabs. A tab sees its own changes at once and those of the other one later,
 * which is the worst that a real browser does. Here the test decides when "later" is.
 */
class TwoTabs {
  readonly #tabs = [new Map<string, string>(), new Map<string, string>()] as const;
  readonly #news: { key: string; value: string }[] = [];
  writes = 0;

  /** The session of each tab, for stores that follow it. */
  readonly sessions = [this.#open(0), this.#open(1)] as const;
  readonly one = this.sessions[0].getState;
  readonly other = this.sessions[1].getState;

  #open(tab: 0 | 1) {
    const values = this.#tabs[tab];
    const store = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        this.writes += 1;
        if (values.get(key) !== value) this.#news.push({ key, value });
        values.set(key, value);
      },
    };
    const repository = new LocalProgressRepository(new JsonStorage(store));
    return createLessonSession(carSimulation, repository);
  }

  /** Delivers all news, including the answers to them. Both tabs then see the last value. */
  settle(): void {
    for (let rounds = 0; this.#news.length > 0; rounds += 1) {
      if (rounds > 10) throw new Error('The tabs never stop answering each other');
      for (const { key, value } of this.#news.splice(0)) {
        for (const values of this.#tabs) values.set(key, value);
        fireEvent(window, new StorageEvent('storage', { key }));
      }
    }
  }
}

describe('a lesson in two tabs', () => {
  it('shows in one tab what happens in the other', () => {
    const { one, other, ...tabs } = open();
    one().run(build);
    tabs.settle();
    expect(other().timeline.current.state.cars).toHaveLength(1);
    expect(other().progress).toEqual(one().progress);
  });

  it('keeps the work of both when they change different things in the same moment', () => {
    const { one, other, ...tabs } = open();
    one().run(build);
    one().run(build);
    other().answerTransfer('shared', 'phone-a');
    other().moveOn('concepts');
    tabs.settle();
    for (const tab of [one, other]) {
      expect(tab().timeline.lastIndex).toBe(2);
      expect(tab().progress).toMatchObject({
        completed: ['build', 'concepts'],
        transfer: { shared: 'phone-a' },
      });
    }
  });

  it('agrees on one recording when both were used in the same moment', () => {
    const { one, other, ...tabs } = open();
    one().run(build);
    one().run(build);
    other().run({ type: 'manufacture', color: 'blue' });
    tabs.settle();
    expect(one().timeline.commands).toEqual([build, build]);
    expect(other().timeline.commands).toEqual([build, build]);
    expect(other().progress.tasks).toEqual(['build-first', 'build-second']);
  });

  it('continues with the newest state instead of overwriting it', () => {
    const { one, other, ...tabs } = open();
    one().run(build);
    tabs.settle();
    other().run(build);
    tabs.settle();
    expect(one().timeline.lastIndex).toBe(2);
  });

  it('starts over in both, and nothing from before comes back', () => {
    const { one, other, ...tabs } = open();
    one().run(build);
    one().submitQuiz();
    tabs.settle();
    other().startOver();
    one().run(build);
    tabs.settle();
    for (const tab of [one, other]) {
      expect(tab().timeline.lastIndex).toBe(0);
      expect(tab().progress).toMatchObject({ completed: [], tasks: [], quizSubmitted: false });
    }
  });

  it('starts the new example over when the other tab starts the lesson over', () => {
    const { other, sessions, ...tabs } = open();
    const library = createTransferStore<{ isClosed: boolean; close: () => void }>(
      sessions[0],
      (set) => ({ isClosed: false, close: () => set({ isClosed: true }) }),
    );
    library.getState().close();
    other().startOver();
    // This tab has not heard of it yet.
    expect(library.getState().isClosed).toBe(true);
    tabs.settle();
    expect(library.getState().isClosed).toBe(false);
  });

  it('falls silent once both know the same', () => {
    const tabs = new TwoTabs();
    tabs.one().run(build);
    tabs.other().answerQuiz('equal-cars', 'no');
    tabs.settle();
    expect(tabs.other().progress).toEqual(tabs.one().progress);
    const { writes } = tabs;
    fireEvent(window, new Event('pageshow'));
    tabs.settle();
    expect(tabs.writes).toBe(writes);
  });

  function open() {
    const tabs = new TwoTabs();
    return {
      one: tabs.one,
      other: tabs.other,
      sessions: tabs.sessions,
      settle: () => tabs.settle(),
    };
  }
});

describe('a page that was asleep', () => {
  it('looks for news when the visitor returns, because nobody has told it', () => {
    const open = () => createLessonSession(carSimulation, new LocalProgressRepository()).getState;
    const asleep = open();
    const awake = open();
    awake().run(build);
    expect(asleep().timeline.lastIndex).toBe(0);
    fireEvent(document, new Event('visibilitychange'));
    expect(asleep().timeline.lastIndex).toBe(1);
  });
});

describe('preferences in two tabs', () => {
  const saved = () => JSON.parse(localStorage.getItem(PREFERENCES_KEY) ?? '{}') as object;
  const saveElsewhere = (preferences: object) =>
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));

  it('follow a change in the other tab', () => {
    saveElsewhere({ theme: 'dark', textSize: 'large' });
    fireEvent(window, new StorageEvent('storage', { key: PREFERENCES_KEY }));
    expect(usePreferences.getState()).toMatchObject({ theme: 'dark', textSize: 'large' });
  });

  it('do not undo what the other tab has just changed', () => {
    saveElsewhere({ theme: 'dark' });
    usePreferences.getState().update({ motion: 'off' });
    expect(saved()).toMatchObject({ theme: 'dark', motion: 'off' });
  });
});

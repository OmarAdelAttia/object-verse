import { create, type StateCreator, type StoreApi } from 'zustand';
import type { SharedSession } from './createLessonSession.ts';

/**
 * Holds the new example of a lesson, which both parts of its transfer step share. It is not
 * recorded and completes no task. When the learner starts the lesson over, in this tab or in
 * another, it starts over too: the round of the progress grows, and the store returns to its first
 * state.
 *
 * A choice of the view, such as the housing of the coffee machines, is no new example and belongs
 * in a store of its own, which stays.
 */
export function createTransferStore<State extends object>(
  session: Pick<StoreApi<SharedSession>, 'subscribe'>,
  initializer: StateCreator<State>,
) {
  const store = create<State>()(initializer);
  session.subscribe(({ progress }, previous) => {
    if (progress.round !== previous.progress.round) store.setState(store.getInitialState(), true);
  });
  return store;
}

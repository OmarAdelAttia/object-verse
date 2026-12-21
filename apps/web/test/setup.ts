import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { useCarSession } from '@/features/lessons/classes-and-objects/session.ts';
import { useBankSession } from '@/features/lessons/encapsulation/session.ts';
import { usePreferences } from '@/stores/preferences.ts';

// Browser features that jsdom does not implement.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};
window.scrollTo = () => undefined;
Element.prototype.scrollIntoView = () => undefined;

beforeEach(() => {
  localStorage.clear();
  useCarSession.setState(useCarSession.getInitialState(), true);
  useBankSession.setState(useBankSession.getInitialState(), true);
  usePreferences.setState(usePreferences.getInitialState(), true);
});

afterEach(cleanup);

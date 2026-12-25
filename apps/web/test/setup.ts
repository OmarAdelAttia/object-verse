import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { useHousing } from '@/features/lessons/abstraction/housing.ts';
import { useCoffeeSession } from '@/features/lessons/abstraction/session.ts';
import { useCarSession } from '@/features/lessons/classes-and-objects/session.ts';
import { useBankSession } from '@/features/lessons/encapsulation/session.ts';
import { useVehicleSession } from '@/features/lessons/inheritance/session.ts';
import { useTicketFare } from '@/features/lessons/inheritance/ticketFare.ts';
import { usePlayer } from '@/features/lessons/polymorphism/player.ts';
import { usePaymentSession } from '@/features/lessons/polymorphism/session.ts';
import { useDocuments } from '@/features/lessons/names-and-objects/documents.ts';
import { useMemorySession } from '@/features/lessons/names-and-objects/session.ts';
import { useLibrary } from '@/features/lessons/object-relationships/library.ts';
import { useAssemblySession } from '@/features/lessons/object-relationships/session.ts';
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
  useCoffeeSession.setState(useCoffeeSession.getInitialState(), true);
  useHousing.setState(useHousing.getInitialState(), true);
  useVehicleSession.setState(useVehicleSession.getInitialState(), true);
  useTicketFare.setState(useTicketFare.getInitialState(), true);
  usePaymentSession.setState(usePaymentSession.getInitialState(), true);
  useAssemblySession.setState(useAssemblySession.getInitialState(), true);
  useLibrary.setState(useLibrary.getInitialState(), true);
  useMemorySession.setState(useMemorySession.getInitialState(), true);
  useDocuments.setState(useDocuments.getInitialState(), true);
  usePlayer.setState(usePlayer.getInitialState(), true);
  usePreferences.setState(usePreferences.getInitialState(), true);
});

afterEach(cleanup);

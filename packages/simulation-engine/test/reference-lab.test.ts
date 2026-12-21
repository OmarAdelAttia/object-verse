import { describe, expect, it } from 'vitest';
import { ReferenceLabEngine, Timeline, namesFor, type ReferenceLabCommand } from '../src/index.ts';

const engine = new ReferenceLabEngine();
const run = (...commands: ReferenceLabCommand[]) => Timeline.replay(engine, commands).current;
const ringing = ({ state }: ReturnType<typeof run>) =>
  state.phones.filter((phone) => phone.ringing).map((phone) => phone.id);

describe('two independent phones', () => {
  it('rings only the phone that was called', () => {
    expect(ringing(run({ type: 'call', name: 'phone-a' }))).toEqual(['phone-1']);
    expect(ringing(run({ type: 'call', name: 'phone-b' }))).toEqual(['phone-2']);
  });

  it('counts calls per phone', () => {
    const { state } = run({ type: 'call', name: 'phone-a' }, { type: 'call', name: 'phone-a' });
    expect(state.phones.map((phone) => phone.callsReceived)).toEqual([2, 0]);
  });
});

describe('two names for one phone', () => {
  const bind: ReferenceLabCommand = { type: 'bind', name: 'work-phone', sameAs: 'phone-a' };

  it('does not create a third phone', () => {
    const { state } = run(bind);
    expect(state.phones).toHaveLength(2);
    expect(namesFor(state, 'phone-1')).toEqual(['phone-a', 'work-phone']);
  });

  it('rings the shared phone through either name', () => {
    expect(ringing(run(bind, { type: 'call', name: 'work-phone' }))).toEqual(['phone-1']);
    expect(ringing(run(bind, { type: 'call', name: 'phone-a' }))).toEqual(['phone-1']);
  });

  it('lets a name move to another phone without changing either phone', () => {
    const { state } = run(bind, { type: 'bind', name: 'work-phone', sameAs: 'phone-b' });
    expect(namesFor(state, 'phone-1')).toEqual(['phone-a']);
    expect(state.phones).toEqual(engine.initialState.phones);
  });
});

it('reports a name that refers to nothing', () => {
  expect(run({ type: 'call', name: 'work-phone' }).outcome).toEqual({
    status: 'unbound-name',
    name: 'work-phone',
  });
  expect(run({ type: 'bind', name: 'phone-b', sameAs: 'work-phone' }).outcome).toEqual({
    status: 'unbound-name',
    name: 'work-phone',
  });
});

it('stops ringing when the caller hangs up', () => {
  expect(ringing(run({ type: 'call', name: 'phone-a' }, { type: 'hang-up' }))).toEqual([]);
});

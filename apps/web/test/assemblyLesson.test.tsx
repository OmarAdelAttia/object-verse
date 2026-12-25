import { AssemblyEngine, Timeline, type AssemblyCommand } from '@objectverse/simulation-engine';
import { renderHook, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import {
  tasksAchievedBy,
  useAssemblySession,
} from '@/features/lessons/object-relationships/session.ts';
import { useAssemblyNarration } from '@/features/lessons/object-relationships/useAssemblyNarration.ts';
import { createI18n, loadDictionary } from '@/i18n/i18n.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { renderApp } from './renderApp.tsx';

const LESSON = '/en/learn/object-relationships';

const workbench = () => screen.getByRole('region', { name: 'Assembly laboratory' });
const caption = () => within(workbench()).getByRole('status');
/** The part of the picture, which comes before the buttons of the same name. */
const part = (name: string) => within(workbench()).getAllByRole('group', { name })[0]!;
const button = (name: string) => screen.getByRole('button', { name });

/** Opens a step of the lesson with movement off, so that every picture shows its end at once. */
async function openStep(step: string, mode: 'realLife' | 'developer' = 'realLife') {
  usePreferences.setState({ motion: 'off', mode });
  const app = await renderApp(`${LESSON}/${step}`);
  const press = async (...names: string[]) => {
    for (const name of names) await app.user.click(button(name));
  };
  return { ...app, press };
}

describe('the assembly laboratory', () => {
  it('opens with three players on the bench, and no house and no team', async () => {
    await openStep('parts');
    expect(caption()).toHaveTextContent(
      'Mia, Sam, and Lea are on the bench. There is no house and no team yet.',
    );
    expect(part('The plot')).toHaveTextContent('No house yet');
    expect(part('The team')).toHaveTextContent('No team yet');
    expect(within(part('The team')).getAllByRole('listitem')).toHaveLength(3);
  });

  it('builds a house that makes its rooms, and a team of players who were there before it', async () => {
    const { press } = await openStep('parts');
    await press('Build the house');
    const rooms = within(part('The plot')).getByRole('list', { name: 'The house' });
    expect(
      within(rooms)
        .getAllByRole('listitem')
        .map((room) => room.textContent),
    ).toEqual([
      'Kitchen Made by the house',
      'Living room Made by the house',
      'Bedroom Made by the house',
    ]);
    await press('Put the team together');
    expect(within(part('The team')).getAllByText('In the team')).toHaveLength(3);
    expect(useAssemblySession.getState().progress.tasks).toEqual(
      expect.arrayContaining(['build-house', 'form-team']),
    );
  });

  it('takes the rooms along with the house, and leaves the players when the team goes', async () => {
    const { press } = await openStep('remove');
    await press('Build the house', 'Put the team together', 'Demolish the house');
    expect(caption()).toHaveTextContent(
      'The house was demolished. Its rooms went with it, because nothing else had them.',
    );
    expect(within(part('The plot')).queryByRole('list', { name: 'The house' })).toBeNull();
    expect(part('The plot')).toHaveTextContent('No house yet');
    await press('Dissolve the team');
    expect(within(part('The team')).getAllByText('Still here')).toHaveLength(3);
    expect(button('Put the team together')).toBeInTheDocument();
  });

  it('keeps the kitchen, and lets a player leave and join with the same button', async () => {
    const { press } = await openStep('experiment');
    await press('Build the house', 'Take the kitchen out');
    expect(caption()).toHaveTextContent(
      'The house keeps its rooms. It offers no way to take the kitchen out.',
    );
    expect(part('The plot')).toHaveTextContent('Kitchen Kept by the house');
    expect(screen.queryByRole('group', { name: 'The players' })).toBeNull();
    await press('Put the team together', 'Sam leaves');
    expect(caption()).toHaveTextContent(
      'Sam left the team and is still on the bench. The team plays on with Mia and Lea.',
    );
    expect(button('Sam joins')).toBeInTheDocument();
    await press('Sam joins');
    expect(caption()).toHaveTextContent('Sam joined the team. It plays with Mia, Lea, and Sam.');
    expect(useAssemblySession.getState().progress.tasks).toEqual(
      expect.arrayContaining(['take-room', 'leave-team']),
    );
  });

  it('shows the fields of each object, and nothing a player does not have', async () => {
    const { press } = await openStep('experiment');
    await press('Build the house', 'Put the team together', 'Lea leaves');
    const row = (field: string) =>
      within(screen.getByRole('row', { name: new RegExp(`^${field}`) }))
        .getAllByRole('cell')
        .map((cell) => cell.textContent.replace(' (changed)', ''));
    expect(row('Rooms')[0]).toBe('kitchen, living room, and bedroom');
    expect(row('Players')[1]).toBe('Mia and Sam');
    expect(row('Name').slice(2)).toEqual(['Mia', 'Sam', 'Lea']);
    expect(row('Name')[0]).toBe('does not apply');
  });

  it.each([
    ['python', 'house = House()', 'team = Team([mia, sam, lea])', 'None', '_rooms'],
    ['typescript', 'house = new House()', 'team = new Team([mia, sam, lea])', 'null', '#rooms'],
  ] as const)(
    'writes the requests and the objects as %s writes them in Developer',
    async (programmingLanguage, build, form, nothing, field) => {
      usePreferences.setState({ programmingLanguage });
      const { press, user } = await openStep('experiment', 'developer');
      expect(within(workbench()).getByText(`house = ${nothing}`)).toBeInTheDocument();
      await press(build, form, 'team.remove(sam)');
      expect(part('house: House')).toBeInTheDocument();
      expect(
        within(workbench()).getByText('sam: Player', { selector: 'li code' }),
      ).toBeInTheDocument();
      expect(button('team.add(sam)')).toBeInTheDocument();
      expect(
        button(
          programmingLanguage === 'python'
            ? 'house.take_room("kitchen")'
            : 'house.takeRoom("kitchen")',
        ),
      ).toBeInTheDocument();
      // Developer mode opens the code first.
      await user.click(screen.getByRole('tab', { name: 'State' }));
      const rooms = within(screen.getByRole('row', { name: new RegExp(`^${field}`) })).getAllByRole(
        'cell',
      );
      expect(rooms[0]).toHaveTextContent(
        `${programmingLanguage === 'python' ? '' : 'new '}Room("kitchen")`,
      );
    },
  );
});

describe('the prediction of the laboratory', () => {
  it('completes the work of the learner before it dissolves a team that Sam has left', async () => {
    const { press, user } = await openStep('predict');
    // A learner who starts here gets the setup of the prediction: the house, and a team without Sam.
    expect(part('The plot')).toHaveTextContent('Kitchen Made by the house');
    expect(within(part('The team')).getAllByText('In the team')).toHaveLength(2);
    await user.click(screen.getByRole('radio', { name: 'Sam, Mia and Lea are all still there' }));
    await press('Dissolve the team without Sam');
    expect(caption()).toHaveTextContent(
      'The team was dissolved. Mia and Lea are still here and can play in another team.',
    );
    expect(part('The plot')).toHaveTextContent('Kitchen Made by the house');
    expect(screen.getByRole('region', { name: 'What happened' })).toHaveTextContent(
      'You were right.',
    );
  });
});

describe('the library of the transfer step', () => {
  it('takes the pages along with the novel, and leaves the books when the library closes', async () => {
    const { press } = await openStep('transfer');
    const lab = (title: string) =>
      screen.getByRole('heading', { level: 2, name: title }).parentElement!;
    const pages = lab('Pages of a book');
    expect(
      within(pages).getByText(
        'The library holds the novel and the atlas. The novel has three pages, the atlas two.',
      ),
    ).toHaveAttribute('role', 'status');
    await press('Recycle the novel');
    expect(button('Recycle the novel')).toBeDisabled();
    expect(within(pages).queryByText('The novel')).toBeNull();
    expect(
      within(pages).getByText(
        'The novel was recycled. Its pages went with it, because nothing else had them.',
      ),
    ).toHaveAttribute('role', 'status');
    const books = lab('Books of a library');
    await press('Close the library');
    expect(within(books).getAllByText('Still here')).toHaveLength(2);
    expect(within(books).getByText('Closed')).toBeInTheDocument();
  });

  it('shows the lines of the program in Developer', async () => {
    const { press } = await openStep('transfer', 'developer');
    await press('novel = None', 'library = None');
    expect(screen.getAllByText('library = None').length).toBeGreaterThan(1);
    expect(screen.getAllByText('atlas: Book', { selector: 'code' })).toHaveLength(2);
  });
});

describe('the tasks of the laboratory', () => {
  const steps = (...commands: AssemblyCommand[]) =>
    Timeline.replay(new AssemblyEngine(), commands).steps;
  const tasksOf = (...commands: AssemblyCommand[]) => steps(...commands).flatMap(tasksAchievedBy);

  it('count what the steps ask for, and the refusal of the house', () => {
    expect(
      tasksOf(
        { type: 'build' },
        { type: 'form' },
        { type: 'take', room: 'kitchen' },
        { type: 'leave', player: 'sam' },
        { type: 'join', player: 'sam' },
        { type: 'demolish' },
        { type: 'dissolve' },
      ),
    ).toEqual([
      'build-house',
      'form-team',
      'take-room',
      'leave-team',
      'demolish-house',
      'dissolve-team',
    ]);
  });

  it('do not count requests that change nothing', () => {
    expect(
      tasksOf(
        { type: 'take', room: 'kitchen' },
        { type: 'demolish' },
        { type: 'leave', player: 'sam' },
      ),
    ).toEqual([]);
  });
});

describe('the sentences of the laboratory', () => {
  const commands: AssemblyCommand[] = [
    { type: 'build' },
    { type: 'build' },
    { type: 'form' },
    { type: 'form' },
    { type: 'take', room: 'living-room' },
    { type: 'leave', player: 'lea' },
    { type: 'leave', player: 'lea' },
    { type: 'join', player: 'sam' },
    { type: 'leave', player: 'mia' },
    { type: 'leave', player: 'sam' },
    { type: 'dissolve' },
    { type: 'dissolve' },
    { type: 'join', player: 'lea' },
    { type: 'demolish' },
    { type: 'demolish' },
    { type: 'form' },
    { type: 'leave', player: 'sam' },
    { type: 'dissolve' },
    { type: 'form' },
    { type: 'leave', player: 'mia' },
    { type: 'leave', player: 'lea' },
    { type: 'dissolve' },
    { type: 'form' },
    { type: 'leave', player: 'mia' },
    { type: 'leave', player: 'sam' },
    { type: 'leave', player: 'lea' },
    { type: 'dissolve' },
  ];
  const recorded = Timeline.replay(new AssemblyEngine(), commands).steps;

  async function narratorIn(locale: 'en' | 'ar') {
    const i18n = await createI18n();
    await loadDictionary(i18n, locale, 'object-relationships');
    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[`/${locale}`]}>
          <Routes>
            <Route path="/:locale" element={children} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>
    );
    return renderHook(() => useAssemblyNarration(), { wrapper }).result.current;
  }

  it('tells every step in English', async () => {
    const narrate = await narratorIn('en');
    const told = recorded.map((step) => narrate(step).join(' '));
    expect(told).toEqual([
      'Mia, Sam, and Lea are on the bench. There is no house and no team yet.',
      'The house was built, and it made its three rooms itself: the kitchen, the living room, and the bedroom. Nothing else has them.',
      'The house stands already. Nothing changed.',
      'The team was put together from Mia, Sam, and Lea, who were there before it.',
      'The team exists already. Nothing changed.',
      'The house keeps its rooms. It offers no way to take the living room out.',
      'Lea left the team and is still on the bench. The team plays on with Mia and Sam.',
      'Lea is not in the team. Nothing changed.',
      'Sam is in the team already. Nothing changed.',
      'Mia left the team and is still on the bench. The team plays on with Sam.',
      'Sam left the team and is still on the bench. The team has no players now.',
      'The team was dissolved. It had no players.',
      'There is no team. Nothing changed.',
      'There is no team. Nothing changed.',
      'The house was demolished. Its rooms went with it, because nothing else had them.',
      'There is no house. Nothing changed.',
      'The team was put together from Mia, Sam, and Lea, who were there before it.',
      'Sam left the team and is still on the bench. The team plays on with Mia and Lea.',
      'The team was dissolved. Mia and Lea are still here and can play in another team.',
      'The team was put together from Mia, Sam, and Lea, who were there before it.',
      'Mia left the team and is still on the bench. The team plays on with Sam and Lea.',
      'Lea left the team and is still on the bench. The team plays on with Sam.',
      'The team was dissolved. Sam is still here and can play in another team.',
      'The team was put together from Mia, Sam, and Lea, who were there before it.',
      'Mia left the team and is still on the bench. The team plays on with Sam and Lea.',
      'Sam left the team and is still on the bench. The team plays on with Lea.',
      'Lea left the team and is still on the bench. The team has no players now.',
      'The team was dissolved. It had no players.',
    ]);
  });

  it('tells the steps in Arabic, with the gender of each player and of the group', async () => {
    const narrate = await narratorIn('ar');
    const told = recorded.map((step) => narrate(step).join(' '));
    expect(told[6]).toBe('غادرت ليا الفريق وما زالت على المقعد. ويواصل الفريق اللعب بـميا وسام.');
    expect(told[10]).toBe('غادر سام الفريق وما زال على المقعد. لم يعد في الفريق لاعبون.');
    expect(told[8]).toBe('سام في الفريق من قبل. لم يتغيّر شيء.');
    expect(told[7]).toBe('ليا ليست في الفريق. لم يتغيّر شيء.');
    expect(told[18]).toBe('حُلّ الفريق. ميا وليا ما زالتا هنا، ويمكنهما أن تلعبا في فريق آخر.');
    expect(told[22]).toBe('حُلّ الفريق. ما زال سام هنا، ويمكنه أن يلعب في فريق آخر.');
    expect(told[5]).toBe('يحتفظ البيت بغرفه. ولا يقدّم أي طريقة لإخراج غرفة المعيشة.');
  });
});

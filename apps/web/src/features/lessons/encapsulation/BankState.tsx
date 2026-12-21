import { BANK_OBJECTS, total } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import { StateTable } from '@/features/visualizer/StateTable.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { LOCALES } from '@/i18n/locales.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { useAmountFormat } from './amounts.ts';
import { useBankSession } from './session.ts';

/**
 * The table shows every value with the direction of its first letter. A value in a language that is
 * written from right to left therefore starts with this mark, because it may begin with a number.
 */
const RIGHT_TO_LEFT_MARK = '\u200f';

/**
 * Keeps a number such as `-30` in one piece, so that a list of them keeps its order from right to
 * left. Left to right needs no marks, and without them a search in the page finds the list.
 */
const isolate = (text: string): string => `\u2066${text}\u2069`;
const asIs = (text: string): string => text;

/**
 * The state of both objects at the current step. For learners a third row adds up the list, so that
 * a cash box that contradicts itself shows it. Developers read the values as the code writes them.
 */
export function BankState() {
  const locale = useLocale();
  const { t } = useTranslation('encapsulation', { lng: locale });
  const { t: tUi } = useTranslation();
  const isRightToLeft = LOCALES[locale].direction === 'rtl';
  const lead = isRightToLeft ? RIGHT_TO_LEFT_MARK : '';
  const piece = isRightToLeft ? isolate : asIs;
  const { plain, signed } = useAmountFormat();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const { state, command, outcome } = useBankSession((session) => session.timeline.current);

  const fields = isDeveloper
    ? ['balance', 'history'].map(adapter.identifier)
    : [t('state.fields.balance'), t('state.fields.history'), t('state.fields.total')];

  return (
    <StateTable
      caption={t('state.caption')}
      asCode={isDeveloper}
      fields={fields}
      objects={BANK_OBJECTS.map((object, index) => {
        const { balance, history } = state[object];
        const accepted = outcome?.status === 'accepted' && outcome.target === object;
        const isBalanceChanged = accepted && outcome.from !== outcome.to;
        const isHistoryChanged = accepted && command?.type !== 'write';
        const sum = total(history);
        const [opening = 0, ...changes] = history;
        return {
          id: object,
          name: t(`objects.${object}`),
          identity: tUi('workbench.identityValue', { serial: index + 1 }),
          values: isDeveloper
            ? [
                { text: adapter.literal(balance), isChanged: isBalanceChanged },
                {
                  text: `[${history.map(adapter.literal).join(', ')}]`,
                  isChanged: isHistoryChanged,
                },
              ]
            : [
                { text: lead + plain(balance), isChanged: isBalanceChanged },
                {
                  text:
                    lead +
                    [plain(opening), ...changes.map(signed)].map(piece).join(t('state.separator')),
                  isChanged: isHistoryChanged,
                },
                {
                  text:
                    lead +
                    (sum === balance
                      ? plain(sum)
                      : t('state.totalDiffers', { total: plain(sum), balance: plain(balance) })),
                  isChanged: isHistoryChanged || isBalanceChanged,
                },
              ],
        };
      })}
    />
  );
}

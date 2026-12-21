import type { FactoryStep } from './car-factory.ts';
import { DEFAULT_PAINT, carLetter } from './car.ts';
import { NO_CODE, type ExecutedCode, type Literal } from './statement.ts';

/** The program behind a recorded step. A full lot runs no code, because no constructor is called. */
export function carCode({ command, outcome }: FactoryStep): ExecutedCode {
  if (!command || !outcome || outcome.serial === null) return NO_CODE;
  const { type } = command;
  const name = `car-${carLetter(outcome.serial)}`;
  const call = (...values: readonly Literal[]): ExecutedCode => ({
    statements: [{ kind: 'call', name, method: type, values }],
    region: type,
  });

  switch (command.type) {
    case 'manufacture': {
      const values = [command.color ?? DEFAULT_PAINT];
      const statements = [{ kind: 'create', name, type: 'Car', values }] as const;
      return { statements, region: 'constructor' };
    }
    case 'remove':
      return { statements: [{ kind: 'forget', name }], region: null };
    case 'repaint':
      return call(command.color);
    default:
      return call();
  }
}

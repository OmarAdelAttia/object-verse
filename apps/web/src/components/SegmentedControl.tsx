import { useId } from 'react';
import styles from './SegmentedControl.module.scss';
import { cx } from './cx.ts';

interface Option<Value extends string> {
  readonly value: Value;
  readonly label: string;
}

interface SegmentedControlProps<Value extends string> {
  readonly legend: string;
  readonly options: readonly Option<Value>[];
  readonly value: Value;
  readonly onChange: (value: Value) => void;
  readonly showLegend?: boolean;
}

/** A radio group that looks like one control. Arrow keys and screen readers work natively. */
export function SegmentedControl<Value extends string>({
  legend,
  options,
  value,
  onChange,
  showLegend = false,
}: SegmentedControlProps<Value>) {
  const name = useId();
  return (
    <fieldset className={styles.group}>
      <legend className={cx(styles.legend, !showLegend && 'visuallyHidden')}>{legend}</legend>
      <div className={styles.track}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

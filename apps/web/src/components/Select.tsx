import styles from './Select.module.scss';

interface Option<Value extends string | number> {
  readonly value: Value;
  readonly label: string;
}

interface SelectProps<Value extends string | number> {
  /** For screen readers. The chosen value and the place of the list tell everybody else. */
  readonly label: string;
  readonly options: readonly Option<Value>[];
  readonly value: Value;
  readonly onChange: (value: Value) => void;
}

/**
 * One choice from a list that may grow, such as the programming languages. The browser draws the
 * list, so keyboards, screen readers and phones work as everywhere else.
 */
export function Select<Value extends string | number>({
  label,
  options,
  value,
  onChange,
}: SelectProps<Value>) {
  return (
    <label className={styles.field}>
      <span className="visuallyHidden">{label}</span>
      <select
        className={styles.select}
        value={value}
        onChange={(event) => {
          const chosen = options.find((option) => String(option.value) === event.target.value);
          if (chosen) onChange(chosen.value);
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

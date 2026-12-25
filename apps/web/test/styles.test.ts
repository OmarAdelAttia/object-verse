import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import { compile } from 'sass';
import { describe, expect, it } from 'vitest';

/** Every style module of the app, by its path from this folder. Nothing of them is imported. */
const modules = Object.keys(import.meta.glob('../src/**/*.module.scss'));

/** The classes of the element that a selector styles, which follow its last combinator. */
const subjectClasses = (selector: string): string[] => {
  const subject =
    selector
      .trim()
      .split(/\s*[>+~]\s*|\s+/)
      .at(-1) ?? '';
  return [...subject.matchAll(/\.([\w-]+)/g)].flatMap(([, name]) => (name ? [name] : []));
};

/** The names that a declaration of `container` or `container-name` gives its element. */
const namesOf = (value: string): string[] =>
  (value.split('/')[0] ?? '').trim().split(/\s+/).filter(Boolean);

describe('the container queries of the style modules', () => {
  it('finds the style modules', () => {
    expect(modules.length).toBeGreaterThan(20);
  });

  // A container query looks for the container among the ancestors of an element, never at the
  // element itself. A rule inside `@container stage` for the element that is the container `stage`
  // therefore never applies, and nothing else reports it. The columns of lesson 7.1 were lost so.
  it.each(modules)('never style their own container in %s', (path) => {
    const { css } = compile(fileURLToPath(new URL(path, import.meta.url)));
    const root = postcss.parse(css);
    const containers = new Map<string, Set<string>>();
    root.walkDecls(/^container(-name)?$/, (declaration) => {
      const rule = declaration.parent;
      if (rule?.type !== 'rule') return;
      for (const name of namesOf(declaration.value)) {
        const classes = containers.get(name) ?? new Set<string>();
        for (const selector of rule.selectors) {
          for (const name of subjectClasses(selector)) classes.add(name);
        }
        containers.set(name, classes);
      }
    });

    const problems: string[] = [];
    root.walkAtRules('container', (query) => {
      const name = /^([a-z][\w-]*)\s*\(/i.exec(query.params)?.[1];
      const own = name === undefined ? undefined : containers.get(name);
      if (!own) return;
      query.walkRules((rule) => {
        for (const selector of rule.selectors) {
          if (subjectClasses(selector).some((name) => own.has(name))) {
            problems.push(`${selector} inside @container ${query.params}`);
          }
        }
      });
    });
    expect(problems).toEqual([]);
  });
});

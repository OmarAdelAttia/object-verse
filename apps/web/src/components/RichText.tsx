import { Fragment } from 'react';

const MARKUP = /(\*\*[^*]+\*\*|`[^`]+`)/;

/**
 * Renders the two kinds of inline markup that lesson texts may contain. Everything else stays
 * plain text, so content files can never add elements or scripts to the page.
 */
export function RichText({ children }: { readonly children: string }) {
  return children.split(MARKUP).map((part, index) => {
    if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) {
      return (
        <code key={index} dir="ltr">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

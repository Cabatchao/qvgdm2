import { Fragment } from 'react';

/** Render the line breaks and emphasis in the approved local copy as React nodes. */
export default function CopyMarkup({ html }: { html: string }) {
  return <>{html.split(/(<br\s*\/?>|<em>.*?<\/em>)/g).map((part, index) => {
    if (/^<br\s*\/?>$/.test(part)) return <br key={index} />;
    if (part.startsWith('<em>') && part.endsWith('</em>')) {
      return <em key={index}>{part.slice(4, -5)}</em>;
    }
    return <Fragment key={index}>{part}</Fragment>;
  })}</>;
}

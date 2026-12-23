import { type CSSProperties, Fragment } from 'react';

/**
 * Words that swing up into place one after another. Put it inside a
 * <Reveal effect="words">, or an element with class "words-now" to play at once.
 */
export function WordRise({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(' ').map((word, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span className="word" style={{ '--word': from + index } as CSSProperties}>
        <span>{word}</span>
      </span>
    </Fragment>
  ));
}

import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { ankiFile, decks, Flashcard, flashcards } from 'utils/shared/flashcards';
import { programmingLanguageLabel } from 'utils/shared/programmingLanguages';
import { readReviews, ReviewRecord, scheduleReview } from 'utils/shared/cardReviews';
import { Buttons, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { AnswerList } from './AnswerList';
import { CodeLanguageProvider, LanguageCode, useCodeLanguage } from './CodeLanguage';
import { useSaved } from './useSaved';
import { tones, useLinkedChoice } from './Visualizer';

type Records = Record<string, ReviewRecord>;

const ids = flashcards.map(({ id }) => id);
const slug = (deck: string) => deck.toLowerCase().replace(/ /g, '-');
const cardsIn = (deck: string) =>
  flashcards.filter((card) => deck === 'all' || slug(card.deck) === deck);
const primary = {
  background: '#eed639',
  borderColor: '#eed639',
  color: '#17191b',
  fontWeight: 700,
};

/** "in 10 minutes" or "in 3 days" */
const wait = (milliseconds: number) => {
  const days = Math.round(milliseconds / 86400000);
  if (days) return days === 1 ? 'in 1 day' : `in ${days} days`;
  const hours = Math.round(milliseconds / 3600000);
  if (hours) return hours === 1 ? 'in 1 hour' : `in ${hours} hours`;
  const minutes = Math.max(1, Math.ceil(milliseconds / 60000));
  return minutes === 1 ? 'in 1 minute' : `in ${minutes} minutes`;
};

const Board = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 20px 28px;
  align-items: start;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
  h3 {
    margin-top: 0;
  }
`;

const Card = styled.div`
  padding: 18px 20px;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 10px;
  background: ${({ theme }) => theme.color.backgroundPrimary};
  && h3 {
    margin: 6px 0 16px;
    font-size: 20px;
    line-height: 1.55;
    outline: none;
  }
  && p {
    font-size: 16px;
    line-height: 1.75;
  }
  && small {
    font-size: 13px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  > div {
    outline: none;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

const Back = ({ card }: { card: Flashcard }) => (
  <>
    {card.code && <LanguageCode code={card.code} />}
    {card.back.map((text) => (
      <p key={text}>{text}</p>
    ))}
    {card.link && (
      <p>
        Read more:{' '}
        <Link href={card.link.href}>
          <a>{card.link.title}</a>
        </Link>
      </p>
    )}
  </>
);

/** Saves the chosen deck as a file that Anki can import. */
const AnkiDownload = ({ cards }: { cards: Flashcard[] }) => {
  const language = useCodeLanguage();
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([ankiFile(cards, language)], { type: 'text/plain;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `skilled-dev-flashcards-${language}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div>
      <h3>Get these cards for Anki</h3>
      <p>
        The file has {cards.length} cards
        {cards.some(({ code }) => code) &&
          `, with the code in ${programmingLanguageLabel(language)}`}
        . In Anki on a computer, choose File, then Import, and open it.
      </p>
      <Buttons>
        <button type="button" onClick={download}>
          Download {cards.length} cards for Anki
        </button>
      </Buttons>
    </div>
  );
};

const Schedule = ({
  records,
  now,
  onClear,
}: {
  records: Records;
  now: number;
  onClear: () => void;
}) => {
  const seen = flashcards
    .filter(({ id }) => records[id])
    .sort((a, b) => records[a.id].due - records[b.id].due);
  if (!seen.length) return null;
  return (
    <details>
      <summary>Your review dates ({seen.length})</summary>
      <ul>
        {seen.map(({ id, front }) => (
          <li key={id}>
            {front} <strong>{records[id].due <= now ? 'now' : wait(records[id].due - now)}</strong>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onClear}>
        Clear all my review dates
      </button>
    </details>
  );
};

export default function SpacedReview() {
  const [deck, setDeck] = useLinkedChoice(['all', ...decks.map(slug)], 'all');
  // The name and the format are older than this page, and people have reviews saved under them.
  const [records, setRecords] = useSaved<Records>('skilled-pattern-review-v1', {}, (stored) =>
    readReviews(JSON.stringify(stored), ids),
  );
  const [now, setNow] = React.useState(0);
  const [isAnswerShown, setIsAnswerShown] = React.useState(false);
  /** Cards still to come when someone goes through a deck that has nothing due. */
  const [extra, setExtra] = React.useState<Flashcard[] | null>(null);
  const front = React.useRef<HTMLHeadingElement>(null);
  const answer = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  React.useEffect(() => {
    setIsAnswerShown(false);
    setExtra(null);
  }, [deck]);
  React.useEffect(() => {
    if (!isAnswerShown) return;
    answer.current?.focus({ preventScroll: true });
    answer.current?.scrollIntoView?.({ block: 'nearest' });
  }, [isAnswerShown]);

  const isDue = ({ id }: Flashcard) => !records[id] || records[id].due <= now;
  const cards = cardsIn(deck);
  // Cards that came back go before new ones, the longest waiting first.
  const due = cards
    .filter(isDue)
    .sort((a, b) => (records[a.id]?.due ?? Infinity) - (records[b.id]?.due ?? Infinity) || 0);
  const queue = extra || due;
  const card = queue[0];

  const grade = (remembered: boolean) => {
    const time = Date.now();
    // A card that isn't due keeps its date when you know it.
    if (!extra || !remembered)
      setRecords({ ...records, [card.id]: scheduleReview(records[card.id], remembered, time) });
    if (extra) setExtra(extra.length > 1 ? extra.slice(1) : null);
    setNow(time);
    setIsAnswerShown(false);
    front.current?.focus({ preventScroll: true });
  };
  const soonest = Math.min(...cards.map(({ id }) => records[id]?.due ?? Infinity));

  return (
    <CodeLanguageProvider>
      <ToolPanel aria-labelledby="review-title">
        <ChoiceAnchors ids={decks.map(slug)} />
        <h2 id="review-title">Review your flashcards</h2>
        <Buttons role="group" aria-label="Deck">
          {['all', ...decks].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={slug(name) === deck}
              onClick={() => setDeck(slug(name))}
            >
              {name === 'all' ? 'All decks' : name} ({cardsIn(slug(name)).filter(isDue).length})
            </button>
          ))}
        </Buttons>
        <Board>
          <Card>
            <small>
              {extra
                ? `Extra practice · ${extra.length} left`
                : `${card ? `${card.deck} · ` : ''}${due.length} to review`}
            </small>
            <h3 ref={front} tabIndex={-1}>
              {card ? card.front : 'Nothing to review in this deck right now.'}
            </h3>
            {!card && (
              <>
                <p>The next card comes back {wait(soonest - now)}.</p>
                <Buttons>
                  <button type="button" onClick={() => setExtra(cards)}>
                    Go through all {cards.length} anyway
                  </button>
                </Buttons>
              </>
            )}
            {card && !isAnswerShown && (
              <Buttons>
                <button type="button" style={primary} onClick={() => setIsAnswerShown(true)}>
                  Show the answer
                </button>
              </Buttons>
            )}
            {card && isAnswerShown && (
              <div ref={answer} tabIndex={-1}>
                <Back card={card} />
                <Buttons>
                  <button
                    type="button"
                    style={{ borderColor: tones.changed }}
                    onClick={() => grade(false)}
                  >
                    Forgot it: again in 10 minutes
                  </button>
                  <button
                    type="button"
                    style={{ borderColor: tones.done }}
                    onClick={() => grade(true)}
                  >
                    {extra
                      ? 'Knew it'
                      : `Knew it: again ${wait(scheduleReview(records[card.id], true, 0).due)}`}
                  </button>
                </Buttons>
              </div>
            )}
          </Card>
          <div>
            <AnkiDownload cards={cards} />
            <Schedule records={records} now={now} onClear={() => setRecords({})} />
          </div>
        </Board>
      </ToolPanel>
      <AnswerList
        title={`All ${flashcards.length} coding interview flashcards`}
        intro="Every card with its answer, if you would rather read them or look one up."
        groups={decks.map((name) => ({
          id: `${slug(name)}-cards`,
          name,
          items: flashcards
            .filter((item) => item.deck === name)
            .map((item) => ({
              id: item.id,
              name: item.front,
              label: '',
              body: <Back card={item} />,
            })),
        }))}
      />
    </CodeLanguageProvider>
  );
}

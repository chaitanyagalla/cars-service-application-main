'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Testimonial } from '@prisma/client';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CarFront,
  MapPin,
  Quote,
  Star,
} from 'lucide-react';
import { GOOGLE_RATING } from '@/lib/site-copy';
import styles from './testimonials.module.css';

type Review = Pick<
  Testimonial,
  'id' | 'name' | 'area' | 'carName' | 'text' | 'rating' | 'verified'
>;

const REVIEWS_PER_PAGE = 3;
const ROTATION_INTERVAL = 6000;

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('');
}

function Stars({ rating, size = 15 }: { rating: number; size?: number }) {
  const value = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <span className={styles.stars} role="img" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={size}
          fill={index < value ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

// Google's "G" mark, used only to attribute the rating and link to the Google listing.
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
      />
      <path
        fill="#34A853"
        d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
      />
      <path
        fill="#FBBC05"
        d="M11.69 28.18c-.44-1.32-.69-2.73-.69-4.18s.25-2.86.69-4.18v-5.7H4.34A21.99 21.99 0 0 0 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z"
      />
      <path
        fill="#EA4335"
        d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
      />
    </svg>
  );
}

export default function Testimonials({
  reviews,
  googleUrl,
}: {
  reviews: Review[];
  /** The business's Google Maps listing, where all reviews can be read. */
  googleUrl: string;
}) {
  const [selection, setSelection] = useState({ page: 0, featured: 0 });
  const [mobile, setMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [direction, setDirection] = useState<'next' | 'previous'>('next');
  // Id of the long review opened with "Read full review"; any other review shows clamped.
  const [expanded, setExpanded] = useState<string | null>(null);
  const section = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const perPage = mobile ? 1 : REVIEWS_PER_PAGE;
  const pageCount = Math.max(1, Math.ceil(reviews.length / perPage));
  const rotating =
    mobile && !reducedMotion && !hovered && !focused && !expanded && inView && pageVisible;
  const move = useCallback(
    (step: number) => {
      if (pageCount < 2) return;
      setExpanded(null);
      setDirection(step > 0 ? 'next' : 'previous');
      setSelection((current) => ({
        page: ((current.page % pageCount) + step + pageCount) % pageCount,
        featured: 0,
      }));
    },
    [pageCount],
  );

  useEffect(() => {
    const screen = window.matchMedia('(max-width: 650px)');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setMobile(screen.matches);
      setReducedMotion(motion.matches);
    };
    update();
    screen.addEventListener('change', update);
    motion.addEventListener('change', update);
    return () => {
      screen.removeEventListener('change', update);
      motion.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.2,
    });
    const updateVisibility = () => setPageVisible(!document.hidden);
    observer.observe(element);
    updateVisibility();
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, [reviews.length]);

  useEffect(() => {
    if (!rotating || reviews.length < 2) return;
    const timer = window.setTimeout(() => move(1), ROTATION_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [rotating, reviews.length, selection.page, move]);

  if (!reviews.length) return null;

  const page = selection.page % pageCount;
  // Keep the last group full: five reviews are shown as 1–3, then 3–5.
  const start = Math.min(page * perPage, Math.max(0, reviews.length - perPage));
  const group = reviews.slice(start, start + perPage);
  const active = start + Math.min(selection.featured, group.length - 1);
  const review = reviews[active];
  const sample = review.id.startsWith('sample-testimonial-');
  // Longer reviews get smaller type, so one long review doesn't stretch the whole section.
  const length = review.text.length > 320 ? 'long' : review.text.length > 160 ? 'medium' : 'short';
  const open = expanded === review.id;
  const previews = group.map((_, index) => start + index).filter((index) => index !== active);

  return (
    <section
      className={styles.section}
      id="testimonials"
      aria-labelledby="testimonials-heading"
      ref={section}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className={`container ${styles.container}`}>
        <div className={styles.heading}>
          <h2 className="display" id="testimonials-heading">
            Good drives. <em>Great stories.</em>
          </h2>
        </div>

        <div className={styles.layout} data-single={reviews.length === 1}>
          <div className={styles.featured}>
            <div
              className={styles.slide}
              role="region"
              aria-label="Featured testimonial"
              aria-roledescription="carousel"
              aria-live={rotating ? 'off' : 'polite'}
              aria-atomic="true"
              tabIndex={pageCount > 1 ? 0 : undefined}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                event.preventDefault();
                move(event.key === 'ArrowRight' ? 1 : -1);
              }}
              onPointerDown={(event) => {
                if (event.pointerType === 'touch')
                  touch.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerCancel={() => {
                touch.current = null;
              }}
              onPointerUp={(event) => {
                const start = touch.current;
                touch.current = null;
                if (!start) return;
                const dx = event.clientX - start.x;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(event.clientY - start.y))
                  move(dx < 0 ? 1 : -1);
              }}
            >
              <Quote
                className={styles.watermark}
                size={180}
                strokeWidth={0.65}
                aria-hidden="true"
              />
              <div className={`${styles.story} ${mobile ? styles[direction] : ''}`} key={review.id}>
                <div className={styles.cardTop}>
                  <Stars rating={review.rating} />
                </div>
                <blockquote data-length={length}>
                  <p
                    id={`review-text-${review.id}`}
                    className={length === 'long' && !open ? styles.clamped : undefined}
                  >
                    “{review.text}”
                  </p>
                </blockquote>
                {length === 'long' && (
                  <button
                    className={styles.more}
                    type="button"
                    aria-expanded={open}
                    aria-controls={`review-text-${review.id}`}
                    onClick={() => setExpanded(open ? null : review.id)}
                  >
                    {open ? 'Show less' : 'Read full review'}
                  </button>
                )}
                <div className={styles.person}>
                  <span className={styles.avatar} aria-hidden="true">
                    {initials(review.name)}
                  </span>
                  <div className={styles.identity}>
                    <strong>{review.name}</strong>
                    {review.area && (
                      <span>
                        <MapPin size={12} aria-hidden="true" /> {review.area}
                      </span>
                    )}
                  </div>
                  {review.verified && !sample && (
                    <span className={styles.verified}>
                      <BadgeCheck size={15} aria-hidden="true" /> Staff verified
                    </span>
                  )}
                </div>
                {review.carName && (
                  <div className={styles.car}>
                    <CarFront size={16} aria-hidden="true" /> {review.carName}
                  </div>
                )}
              </div>
            </div>
            <div className={styles.google}>
              <span className={styles.googleMark}>
                <GoogleMark />
              </span>
              <span
                className={styles.googleScore}
                role="img"
                aria-label={`Rated ${GOOGLE_RATING.toFixed(1)} out of 5 on Google`}
              >
                <span className={styles.googleRating} aria-hidden="true">
                  <strong>{GOOGLE_RATING.toFixed(1)}</strong>
                  <Stars rating={GOOGLE_RATING} size={13} />
                </span>
              </span>
              <a
                className={styles.googleLink}
                href={googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Read all reviews on Google (opens in a new tab)"
              >
                Read all reviews <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>

          {previews.length > 0 && (
            <div className={styles.previews} aria-label="More stories">
              {previews.map((index) => {
                const next = reviews[index];
                return (
                  <button
                    className={styles.preview}
                    type="button"
                    key={next.id}
                    onClick={() => setSelection({ page, featured: index - start })}
                    aria-label={`Read ${next.name}’s testimonial`}
                  >
                    <div className={styles.previewTop}>
                      <Stars rating={next.rating} />
                      <ArrowRight size={18} aria-hidden="true" />
                    </div>
                    <p>“{next.text}”</p>
                    <div className={styles.previewPerson}>
                      <span className={styles.smallAvatar} aria-hidden="true">
                        {initials(next.name)}
                      </span>
                      <span>
                        <strong>{next.name}</strong>
                        <span>{next.carName || next.area}</span>
                      </span>
                      {next.id.startsWith('sample-testimonial-') && (
                        <span className={styles.sampleLabel}>Sample</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className={styles.bottom}>
          {reviews.length > 1 && (
            <div className={styles.navigation} role="group" aria-label="Testimonial navigation">
              <span
                className={styles.counter}
                aria-live={rotating ? 'off' : 'polite'}
                aria-label={
                  mobile
                    ? `Showing review ${active + 1} of ${reviews.length}`
                    : `Showing reviews ${start + 1} to ${start + group.length} of ${reviews.length}`
                }
              >
                <strong>
                  {mobile
                    ? String(active + 1).padStart(2, '0')
                    : `${String(start + 1).padStart(2, '0')}–${String(start + group.length).padStart(2, '0')}`}
                </strong>
                <span>/</span>
                {String(reviews.length).padStart(2, '0')}
              </span>
              {pageCount > 1 && (
                <>
                  <button type="button" onClick={() => move(-1)} aria-label="Previous testimonial">
                    <ArrowLeft size={19} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => move(1)} aria-label="Next testimonial">
                    <ArrowRight size={19} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

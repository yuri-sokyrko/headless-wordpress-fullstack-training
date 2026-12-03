import { describe, expect, it } from 'vitest';

import {
  articleJsonLd,
  breadcrumbJsonLd,
  faqEntriesFromBlocks,
  faqJsonLd,
  isoInstant,
  jsonLdScriptProps,
  organizationJsonLd,
  reviewJsonLd,
  serializeJsonLd,
  type JsonLdContext,
} from './jsonLd';

const CTX: JsonLdContext = { siteUrl: 'https://blamethe.tech' };

describe('incompleteness guards', () => {
  it('drops an Organization with no name', () => {
    expect(
      organizationJsonLd({ name: '  ', description: null, socialLinks: null }, CTX)
    ).toBeNull();
  });

  it('omits sameAs rather than emitting an empty array', () => {
    const node = organizationJsonLd(
      { name: 'Blame The Tech', description: null, socialLinks: [] },
      CTX
    );
    expect(node).not.toBeNull();
    expect(node && 'sameAs' in node).toBe(false);
  });

  it('rejects a social link with no scheme', () => {
    const node = organizationJsonLd(
      { name: 'x', description: null, socialLinks: [{ network: ['github'], url: 'github.com/x' }] },
      CTX
    );
    expect(node && 'sameAs' in node).toBe(false);
  });

  it('drops a one-item breadcrumb', () => {
    expect(breadcrumbJsonLd([{ name: 'Home', path: '/en' }], CTX)).toBeNull();
  });

  it('numbers breadcrumb positions from 1, contiguously, with absolute items', () => {
    const node = breadcrumbJsonLd(
      [
        { name: 'Home', path: '/en' },
        { name: 'The blog', path: '/en/blog' },
      ],
      CTX
    );
    expect(node?.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://blamethe.tech/en' },
      { '@type': 'ListItem', position: 2, name: 'The blog', item: 'https://blamethe.tech/en/blog' },
    ]);
  });

  it('drops an Article with a placeholder author', () => {
    expect(
      articleJsonLd(
        {
          headline: 'A real headline',
          description: null,
          path: '/en/blog/blog-01',
          datePublishedGmt: '2024-09-02T08:00:00',
          dateModifiedGmt: null,
          authorName: '',
          imageUrl: null,
        },
        CTX
      )
    ).toBeNull();
  });

  it('references the publisher by @id instead of restating it', () => {
    const node = articleJsonLd(
      {
        headline: 'A real headline',
        description: null,
        path: '/en/blog/blog-01',
        datePublishedGmt: '2024-09-02T08:00:00',
        dateModifiedGmt: null,
        authorName: 'The Reporter',
        imageUrl: null,
      },
      CTX
    );
    expect(node?.publisher).toEqual({ '@id': 'https://blamethe.tech/#organization' });
    // WordPress omits the zone marker; schema.org needs one.
    expect(node?.datePublished).toBe('2024-09-02T08:00:00Z');
    // dateModified falls back to datePublished rather than going missing.
    expect(node?.dateModified).toBe('2024-09-02T08:00:00Z');
  });

  it('drops a Review with no rating, and one outside the scale', () => {
    const base = {
      itemName: 'Acme',
      reviewBody: null,
      path: '/en/reviews/review-01',
      datePublished: null,
    };
    expect(reviewJsonLd({ ...base, ratingValue: null }, CTX)).toBeNull();
    expect(reviewJsonLd({ ...base, ratingValue: 0 }, CTX)).toBeNull();
    expect(reviewJsonLd({ ...base, ratingValue: 11 }, CTX)).toBeNull();
    expect(reviewJsonLd({ ...base, ratingValue: Number.NaN }, CTX)).toBeNull();
  });

  it('reviews an Organization, never a SoftwareApplication', () => {
    const node = reviewJsonLd(
      {
        itemName: 'Acme',
        ratingValue: 7,
        reviewBody: null,
        path: '/en/reviews/review-01',
        datePublished: '2024-09-02',
      },
      CTX
    );
    expect(node?.itemReviewed).toEqual({ '@type': 'Organization', name: 'Acme' });
    expect(node?.reviewRating).toEqual({
      '@type': 'Rating',
      ratingValue: 7,
      bestRating: 10,
      worstRating: 1,
    });
    // An SCF Date Picker value is already a valid schema.org Date.
    expect(node?.datePublished).toBe('2024-09-02');
    // A single review must never carry an average.
    expect('aggregateRating' in (node ?? {})).toBe(false);
  });

  it('drops a FAQPage with fewer than two complete pairs', () => {
    expect(faqJsonLd([])).toBeNull();
    expect(faqJsonLd([{ question: 'Why?', answer: 'Because.' }])).toBeNull();
    expect(
      faqJsonLd([
        { question: 'Why?', answer: '' },
        { question: 'How?', answer: 'Slowly.' },
      ])
    ).toBeNull();
  });

  describe('faqEntriesFromBlocks', () => {
    const heading = (content: string) => ({ __typename: 'CoreHeading', attributes: { content } });
    const paragraph = (content: string) => ({
      __typename: 'CoreParagraph',
      attributes: { content },
    });

    it('pairs a question heading with the paragraphs under it', () => {
      expect(
        faqEntriesFromBlocks([
          heading('Not a question'),
          paragraph('ignored'),
          heading('Who gets blamed?'),
          paragraph('The <em>intern</em>.'),
          paragraph('Always.'),
          heading('How long does it take?'),
          paragraph('Ninety minutes.'),
        ])
      ).toEqual([
        { question: 'Who gets blamed?', answer: 'The intern . Always.' },
        { question: 'How long does it take?', answer: 'Ninety minutes.' },
      ]);
    });

    it('lets a non-paragraph block end the answer', () => {
      expect(
        faqEntriesFromBlocks([
          heading('Who gets blamed?'),
          { __typename: 'BttHobtCta', attributes: { url: '/x' } },
          paragraph('not the answer'),
        ])
      ).toEqual([]);
    });

    it('survives nulls and unexpected shapes', () => {
      expect(faqEntriesFromBlocks(null)).toEqual([]);
      expect(faqEntriesFromBlocks([null, 42, 'nope'])).toEqual([]);
    });
  });

  describe('serialization', () => {
    it('escapes a </script> in editorial text', () => {
      const html = serializeJsonLd({
        reviewBody: 'their docs do </script><script>alert(1)</script>',
      });
      expect(html).not.toContain('</script>');
      expect(html).not.toContain('<');
      // Lossless: escaping is reversible, so the consumer reads the original text.
      expect((JSON.parse(html) as { reviewBody: string }).reviewBody).toBe(
        'their docs do </script><script>alert(1)</script>'
      );
    });

    it('escapes the line separators too', () => {
      expect(serializeJsonLd({ a: '\u2028' })).toContain('\\u2028');
    });
  });

  describe('jsonLdScriptProps', () => {
    it('returns null when every node was dropped', () => {
      expect(jsonLdScriptProps([null, null])).toBeNull();
    });

    it('emits a bare node for one, and a @graph for two', () => {
      const one = jsonLdScriptProps([{ '@type': 'Organization' }]);
      expect(one?.dangerouslySetInnerHTML.__html).not.toContain('@graph');
      const two = jsonLdScriptProps([{ '@type': 'Organization' }, { '@type': 'BreadcrumbList' }]);
      expect(two?.dangerouslySetInnerHTML.__html).toContain('@graph');
      expect(two?.type).toBe('application/ld+json');
    });
  });

  describe('isoInstant', () => {
    it('handles the three shapes WordPress and SCF actually send', () => {
      expect(isoInstant('2024-09-02T08:00:00')).toBe('2024-09-02T08:00:00Z');
      expect(isoInstant('2024-09-02')).toBe('2024-09-02');
      expect(isoInstant('not a date')).toBeNull();
      expect(isoInstant(null)).toBeNull();
    });
  });
});

// The site-level social card. Every route at or below [locale] gets og:image and
// twitter:image pointing here, with width, height and content type filled in by the
// convention — unless yoastToMetadata SET openGraph.images, in which case the
// editor's upload wins by merge (Key Concept 10).
//
// WHY IT IS IN [locale] AND NOT AT src/app/: this path has no file extension, so
// Lesson 09.5's matcher `/((?!api|_next|favicon\.ico|.*\..*).*)` does NOT exclude it.
// At the root it would be 307'd to /en/opengraph-image and 404 for every crawler,
// silently, because no page of ours ever requests it. Lessons 09.5 and 15.5 both
// froze that matcher, and moving one file is cheaper than an exception in a regex
// three modules have agreed not to edit.
import { ImageResponse } from 'next/og';

export const alt =
  'Blame The Tech — incident reports, blame assignment, and reviews nobody asked for';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage({
  params,
}: {
  readonly params: Promise<{ locale: string }>;
}) {
  // Being inside [locale] is what makes this readable at all — a root-level file has
  // no params. The TEXT stays locale-neutral today: Module 20 owns the message
  // catalogues, and half-translating a social card is worse than not translating it.
  const { locale } = await params;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        // Inline styles only: Satori does not run Tailwind, and there is no
        // stylesheet in an image route. A solid background is the right scope.
        background: '#0b1020',
        color: '#f8fafc',
        fontSize: 64,
      }}
    >
      <div style={{ display: 'flex', fontSize: 28, letterSpacing: 4, opacity: 0.7 }}>
        {locale.toUpperCase()}
      </div>
      <div style={{ display: 'flex', fontWeight: 700, lineHeight: 1.1 }}>Blame The Tech</div>
      <div style={{ display: 'flex', fontSize: 32, opacity: 0.8 }}>
        Incident reports · blame assignment · reviews nobody asked for
      </div>
    </div>,
    // NO `fonts` array. next/og bundles a font; fetching a webfont at request time
    // would put a network dependency with a timeout on a route no page exercises,
    // and Satori renders NOTHING rather than rendering badly. Module 21 adds
    // next/font and a local file, which is when a real typeface becomes cheap.
    { ...size }
  );
}

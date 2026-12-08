/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
/** Input for the createIncident mutation. */
export type CreateIncidentInput = {
  /** How sure the reporter is, 0–100. Defaults to 73. */
  blameConfidence?: number | null | undefined;
  /** What happened, as post content. A safe subset of HTML is kept. */
  body?: string | null | undefined;
  /** This is an ID that can be passed to a mutation by the client to track the progress of mutations and catch possible duplicate mutation submissions. */
  clientMutationId?: string | null | undefined;
  /** Minutes of downtime, 0–100000. */
  downtimeMinutes: number;
  /** Where it happened. A real enum, so an illegal value never reaches this resolver. */
  environment: IncidentEnvironment;
  /** Estimated cost in USD. Optional, must not be negative. */
  estimatedCostUsd?: number | null | undefined;
  /** Honoured only for callers holding `edit_others_incidents`. Silently discarded for everyone else — a field in an input type is not permission to set it. */
  isVerified?: boolean | null | undefined;
  language?: LanguageCodeEnum | null | undefined;
  /** When it happened. Anything strtotime() understands, and not in the future. */
  occurredAt: string;
  /** Display name to credit. Defaults to the authenticated user’s display name. */
  reporterDisplayName?: string | null | undefined;
  /** Defaults to OPEN when omitted. */
  resolutionStatus?: IncidentResolutionStatus | null | undefined;
  /** Slug of an EXISTING scapegoat term. Unknown slugs are rejected; no term is ever created. */
  scapegoatSlug: string;
  /** Slug of one of the four severity terms. The set is closed. */
  severitySlug: string;
  /** Optional stack trace. Stored as plain text and rendered escaped inside <pre>. */
  stackTrace?: string | null | undefined;
  /** ACCEPTED AND ALWAYS IGNORED. Every incident is created as `pending`; moderation happens in wp-admin. Present so that clients sending it get a created incident rather than a schema error. */
  status?: PostStatusEnum | null | undefined;
  /** Incident headline. Plain text; markup is stripped. */
  title: string;
};

/** Where an incident happened. Stored as a kebab-case SCF select value; exposed as an enum so consumers get a union type rather than a string. */
export type IncidentEnvironment =
  /** A shared development environment. */
  | 'DEVELOPMENT'
  /** Real users, real money, real pager. */
  | 'PRODUCTION'
  /** The environment that is definitely identical to production. */
  | 'STAGING'
  /** Reproduces nowhere except the reporter’s laptop. */
  | 'WORKS_ON_MY_MACHINE';

/** How far an incident has travelled from "it is broken" to "it is someone else’s fault". */
export type IncidentResolutionStatus =
  /** A scapegoat has been identified. This is the terminal success state. */
  | 'BLAMED'
  /** Symptoms suppressed, cause unknown. */
  | 'MITIGATED'
  /** Still on fire. */
  | 'OPEN'
  /** Accepted as a feature. */
  | 'WONTFIX';

/** Enum of all available language codes */
export type LanguageCodeEnum =
  | 'DE'
  | 'EN'
  | 'UK';

/** Filter item by specific language, default language or list all languages */
export type LanguageCodeFilterEnum =
  | 'ALL'
  | 'DE'
  | 'DEFAULT'
  | 'EN'
  | 'UK';

/** Which HOBT surface produced a lead. Used as a mutation INPUT in Lesson 06.2 and stored in wp_btt_leads.source. */
export type LeadSource =
  /** The hobt-cta Gutenberg block, anywhere it appears. */
  | 'HOBT_CTA_BLOCK'
  /** The site-wide footer form. */
  | 'HOBT_FOOTER'
  /** The hero form on /hobt. */
  | 'HOBT_HERO'
  /** The promo in the incident detail sidebar. */
  | 'INCIDENT_SIDEBAR';

/** Publishing status that controls the visibility and editorial state of content. Determines whether content is published, pending review, in draft state, or private. */
export type PostStatusEnum =
  /** Objects with the acf-disabled status */
  | 'ACF_DISABLED'
  /** Automatically saved content that has not been manually saved */
  | 'AUTO_DRAFT'
  /** Objects with the btt_rejected status */
  | 'BTT_REJECTED'
  /** Content that is saved but not yet published or visible to the public */
  | 'DRAFT'
  /** Objects with the future status */
  | 'FUTURE'
  /** Content that inherits its status from a parent object */
  | 'INHERIT'
  /** Content awaiting review before publication */
  | 'PENDING'
  /** Content only visible to authorized users with appropriate permissions */
  | 'PRIVATE'
  /** Content that is publicly visible to all visitors */
  | 'PUBLISH'
  /** Objects with the request-completed status */
  | 'REQUEST_COMPLETED'
  /** Objects with the request-confirmed status */
  | 'REQUEST_CONFIRMED'
  /** Objects with the request-failed status */
  | 'REQUEST_FAILED'
  /** Objects with the request-pending status */
  | 'REQUEST_PENDING'
  /** Content marked for deletion but still recoverable */
  | 'TRASH';

/** Input for the submitHobtLead mutation. */
export type SubmitHobtLeadInput = {
  /** This is an ID that can be passed to a mutation by the client to track the progress of mutations and catch possible duplicate mutation submissions. */
  clientMutationId?: string | null | undefined;
  /** Optional company name. */
  company?: string | null | undefined;
  /** Must be true. Recorded, and required. */
  consent: boolean;
  /** Lead email address. */
  email: string;
  /** Lead name, 1–190 characters. */
  fullName: string;
  /** One of en, uk, de. */
  locale?: string | null | undefined;
  /** Which HOBT surface produced the lead. */
  source: LeadSource;
  /** Optional team-size bucket. */
  teamSize?: string | null | undefined;
};

/** The tech-radar verdict on a company or tool. */
export type TechReviewVerdict =
  /** Use it. */
  | 'ADOPT'
  /** Read about it; do not ship it. */
  | 'ASSESS'
  /** Stop starting new things with it. */
  | 'HOLD'
  /** Use it somewhere that can fail. */
  | 'TRIAL';

export type LoginMutationVariables = Exact<{
  username: string;
  password: string;
}>;


export type LoginMutation = { login: { authToken: string | null, refreshToken: string | null, user: { id: string, databaseId: number, name: string | null, roles: { nodes: Array<{ name: string | null }> } | null } | null } | null };

export type RefreshTokenMutationVariables = Exact<{
  refreshToken: string;
}>;


export type RefreshTokenMutation = { refreshJwtAuthToken: { authToken: string | null } | null };

export type ViewerQueryVariables = Exact<{ [key: string]: never; }>;


export type ViewerQuery = { viewer: { id: string, databaseId: number, name: string | null, roles: { nodes: Array<{ name: string | null }> } | null } | null };

export type RegisterDeveloperMutationVariables = Exact<{
  email: string;
  displayName: string;
  locale?: string | null | undefined;
}>;


export type RegisterDeveloperMutation = { registerDeveloper: { accepted: boolean, email: string | null } | null };

export type VerifyDeveloperMutationVariables = Exact<{
  userId: number;
  code: string;
  password: string;
}>;


export type VerifyDeveloperMutation = { verifyDeveloper: { verified: boolean } | null };

export type IncidentCardFieldsFragment = { id: string, title: string | null, slug: string | null, date: string | null, severities: { nodes: Array<{ name: string | null, slug: string | null }> } | null, scapegoats: { nodes: Array<{ name: string | null, slug: string | null }> } | null, incidentDetails: { downtimeMinutes: number | null, environment: IncidentEnvironment | null } | null };

export type IncidentDetailFieldsFragment = { id: string, title: string | null, slug: string | null, date: string | null, incidentDetails: { occurredAt: string | null, estimatedCostUsd: number | null, resolutionStatus: IncidentResolutionStatus | null, blameConfidence: number | null, stackTrace: string | null, reporterDisplayName: string | null, isVerified: boolean | null, downtimeMinutes: number | null, environment: IncidentEnvironment | null } | null, severities: { nodes: Array<{ name: string | null, slug: string | null }> } | null, scapegoats: { nodes: Array<{ name: string | null, slug: string | null }> } | null, editorBlocks: Array<
    | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
    | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
    | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
    | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
    | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
    | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
    | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
    | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
    | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
    | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
   | null> | null };

export type MediaFieldsFragment = { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null };

export type PostCardFieldsFragment = { id: string, title: string | null, slug: string | null, date: string | null, excerpt: string | null, featuredImage: { node: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } } | null };

type SeoFields_Incident_Fragment = { seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null };

type SeoFields_MediaItem_Fragment = { seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null };

type SeoFields_Page_Fragment = { seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null };

type SeoFields_Post_Fragment = { seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null };

type SeoFields_TechReview_Fragment = { seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null };

export type SeoFieldsFragment =
  | SeoFields_Incident_Fragment
  | SeoFields_MediaItem_Fragment
  | SeoFields_Page_Fragment
  | SeoFields_Post_Fragment
  | SeoFields_TechReview_Fragment
;

export type TechReviewCardFieldsFragment = { id: string, title: string | null, slug: string | null, featuredImage: { node: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } } | null, techReviewFields: { companyName: string | null, ratingOverall: number | null, verdict: TechReviewVerdict | null } | null };

export type TranslationFieldsFragment = { uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null, translations: Array<{ uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null } | null> | null };

export type PostTranslationFieldsFragment = { uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null, translations: Array<{ uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null } | null> | null };

export type TechReviewTranslationFieldsFragment = { uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null, translations: Array<{ uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null } | null> | null };

export type PageTranslationFieldsFragment = { uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null, translations: Array<{ uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null } | null> | null };

type EditorBlocks_Incident_Fragment = { editorBlocks: Array<
    | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
    | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
    | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
    | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
    | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
    | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
    | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
    | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
    | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
    | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
   | null> | null };

type EditorBlocks_Page_Fragment = { editorBlocks: Array<
    | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
    | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
    | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
    | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
    | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
    | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
    | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
    | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
    | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
    | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
   | null> | null };

type EditorBlocks_Post_Fragment = { editorBlocks: Array<
    | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
    | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
    | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
    | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
    | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
    | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
    | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
    | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
    | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
    | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
   | null> | null };

type EditorBlocks_TechReview_Fragment = { editorBlocks: Array<
    | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
    | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
    | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
    | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
    | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
    | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
    | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
    | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
    | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
    | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
    | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
    | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
   | null> | null };

export type EditorBlocksFragment =
  | EditorBlocks_Incident_Fragment
  | EditorBlocks_Page_Fragment
  | EditorBlocks_Post_Fragment
  | EditorBlocks_TechReview_Fragment
;

export type HobtPromoQueryVariables = Exact<{
  uri: string | number;
}>;


export type HobtPromoQuery = { page: { id: string, title: string | null, uri: string | null, slug: string | null, hobtPromo: { headline: string | null, subheadline: string | null, priceUsd: number | null, seatsLeft: number | null, demoBookingUrl: string | null, startNowUrl: string | null, heroImage: { node: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } } | null, modules: Array<{ title: string | null, summary: string | null, durationMinutes: number | null } | null> | null, testimonials: Array<{ quote: string | null, author: string | null, role: string | null, avatar: { node: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } } | null } | null> | null } | null, editorBlocks: Array<
      | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
      | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
      | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
      | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
      | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
      | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
      | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
      | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
      | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
      | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
     | null> | null, seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null, translations: Array<{ uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null } | null> | null } | null };

export type SubmitHobtLeadMutationVariables = Exact<{
  input: SubmitHobtLeadInput;
}>;


export type SubmitHobtLeadMutation = { submitHobtLead: { accepted: boolean } | null };

export type IncidentsListQueryVariables = Exact<{
  first: number;
  language: LanguageCodeFilterEnum;
  after?: string | null | undefined;
  search?: string | null | undefined;
}>;


export type IncidentsListQuery = { incidents: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ id: string, title: string | null, slug: string | null, date: string | null, severities: { nodes: Array<{ name: string | null, slug: string | null }> } | null, scapegoats: { nodes: Array<{ name: string | null, slug: string | null }> } | null, incidentDetails: { downtimeMinutes: number | null, environment: IncidentEnvironment | null } | null }> } | null };

export type IncidentBySlugQueryVariables = Exact<{
  slug: string | number;
  asPreview?: boolean | null | undefined;
}>;


export type IncidentBySlugQuery = { incident: { uri: string | null, slug: string | null, id: string, title: string | null, date: string | null, incidentDetails: { occurredAt: string | null, estimatedCostUsd: number | null, resolutionStatus: IncidentResolutionStatus | null, blameConfidence: number | null, stackTrace: string | null, reporterDisplayName: string | null, isVerified: boolean | null, downtimeMinutes: number | null, environment: IncidentEnvironment | null } | null, seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null, translations: Array<{ uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null } | null> | null, severities: { nodes: Array<{ name: string | null, slug: string | null }> } | null, scapegoats: { nodes: Array<{ name: string | null, slug: string | null }> } | null, editorBlocks: Array<
      | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
      | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
      | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
      | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
      | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
      | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
      | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
      | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
      | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
      | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
     | null> | null } | null };

export type IncidentSlugsQueryVariables = Exact<{
  first: number;
  language: LanguageCodeFilterEnum;
  after?: string | null | undefined;
}>;


export type IncidentSlugsQuery = { incidents: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ slug: string | null, modifiedGmt: string | null }> } | null };

export type HomepageFeedsQueryVariables = Exact<{
  featuredCount: number;
  recentCount: number;
  language: LanguageCodeFilterEnum;
}>;


export type HomepageFeedsQuery = { catastrophic: { nodes: Array<{ id: string, title: string | null, slug: string | null, date: string | null, severities: { nodes: Array<{ name: string | null, slug: string | null }> } | null, scapegoats: { nodes: Array<{ name: string | null, slug: string | null }> } | null, incidentDetails: { downtimeMinutes: number | null, environment: IncidentEnvironment | null } | null }> } | null, recent: { nodes: Array<{ id: string, title: string | null, slug: string | null, date: string | null, severities: { nodes: Array<{ name: string | null, slug: string | null }> } | null, scapegoats: { nodes: Array<{ name: string | null, slug: string | null }> } | null, incidentDetails: { downtimeMinutes: number | null, environment: IncidentEnvironment | null } | null }> } | null };

export type IncidentTickerQueryVariables = Exact<{
  first: number;
  language: LanguageCodeFilterEnum;
  severities: Array<string> | string;
}>;


export type IncidentTickerQuery = { incidents: { nodes: Array<{ id: string, title: string | null, slug: string | null, date: string | null, severities: { nodes: Array<{ name: string | null, slug: string | null }> } | null, scapegoats: { nodes: Array<{ name: string | null, slug: string | null }> } | null, incidentDetails: { downtimeMinutes: number | null, environment: IncidentEnvironment | null } | null }> } | null };

export type IncidentTermOptionsQueryVariables = Exact<{ [key: string]: never; }>;


export type IncidentTermOptionsQuery = { scapegoats: { nodes: Array<{ slug: string | null, name: string | null }> } | null, severities: { nodes: Array<{ slug: string | null, name: string | null }> } | null };

export type CreateIncidentMutationVariables = Exact<{
  input: CreateIncidentInput;
}>;


export type CreateIncidentMutation = { createIncident: { incident: { databaseId: number, slug: string | null, title: string | null, status: string | null } | null } | null };

export type MediaItemByIdQueryVariables = Exact<{
  id: string | number;
}>;


export type MediaItemByIdQuery = { mediaItem: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null };

export type PrimaryMenuQueryVariables = Exact<{ [key: string]: never; }>;


export type PrimaryMenuQuery = { menuItems: { nodes: Array<{ id: string, parentId: string | null, order: number | null, label: string | null, uri: string | null, target: string | null }> } | null };

export type PageByUriQueryVariables = Exact<{
  uri: string | number;
}>;


export type PageByUriQuery = { page: { id: string, title: string | null, uri: string | null, slug: string | null, editorBlocks: Array<
      | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
      | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
      | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
      | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
      | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
      | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
      | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
      | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
      | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
      | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
     | null> | null, seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null, translations: Array<{ uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null } | null> | null } | null };

export type PageUrisQueryVariables = Exact<{
  first: number;
  language: LanguageCodeFilterEnum;
}>;


export type PageUrisQuery = { pages: { nodes: Array<{ id: string, uri: string | null, modifiedGmt: string | null, translations: Array<{ uri: string | null } | null> | null }> } | null };

export type PostsListQueryVariables = Exact<{
  first: number;
  language: LanguageCodeFilterEnum;
  after?: string | null | undefined;
}>;


export type PostsListQuery = { posts: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ id: string, title: string | null, slug: string | null, date: string | null, excerpt: string | null, featuredImage: { node: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } } | null }> } | null };

export type PostBySlugQueryVariables = Exact<{
  slug: string | number;
  asPreview?: boolean | null | undefined;
}>;


export type PostBySlugQuery = { post: { content: string | null, dateGmt: string | null, modifiedGmt: string | null, id: string, title: string | null, slug: string | null, date: string | null, excerpt: string | null, uri: string | null, author: { node: { name: string | null } } | null, featuredImage: { node: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } } | null, seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null, editorBlocks: Array<
      | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
      | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
      | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
      | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
      | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
      | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
      | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
      | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
      | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
      | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
     | null> | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null, translations: Array<{ uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null } | null> | null } | null };

export type PostsSlugQueryVariables = Exact<{
  first: number;
  language: LanguageCodeFilterEnum;
}>;


export type PostsSlugQuery = { posts: { nodes: Array<{ slug: string | null, modifiedGmt: string | null }> } | null };

export type ReviewsListQueryVariables = Exact<{
  first: number;
  language: LanguageCodeFilterEnum;
  after?: string | null | undefined;
}>;


export type ReviewsListQuery = { techReviews: { pageInfo: { hasNextPage: boolean, endCursor: string | null }, nodes: Array<{ id: string, title: string | null, slug: string | null, featuredImage: { node: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } } | null, techReviewFields: { companyName: string | null, ratingOverall: number | null, verdict: TechReviewVerdict | null } | null }> } | null };

export type ReviewBySlugQueryVariables = Exact<{
  slug: string | number;
  asPreview?: boolean | null | undefined;
}>;


export type ReviewBySlugQuery = { techReview: { id: string, title: string | null, slug: string | null, uri: string | null, techReviewFields: { ratingDx: number | null, ratingDocs: number | null, ratingIncidentResponse: number | null, reviewedAt: string | null, companyName: string | null, ratingOverall: number | null, verdict: TechReviewVerdict | null, pros: Array<{ item: string | null } | null> | null, cons: Array<{ item: string | null } | null> | null } | null, featuredImage: { node: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } } | null, seo: { title: string | null, metaDesc: string | null, canonical: string | null, metaRobotsNoindex: string | null, metaRobotsNofollow: string | null, opengraphTitle: string | null, opengraphDescription: string | null, opengraphImage: { id: string, altText: string | null, sourceUrl: string | null, mediaDetails: { width: number | null, height: number | null } | null } | null } | null, editorBlocks: Array<
      | { __typename: 'BttBlameQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { attribution: string } | null }
      | { __typename: 'BttHobtCta', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { label: string, href: string, variant: string, leadSource: string } | null }
      | { __typename: 'BttIncidentCallout', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { severity: string, incidentSlug: string, headline: string | null, body: string | null, tone: string } | null }
      | { __typename: 'BttIncidentTicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { count: number, severities: Array<string | null> } | null }
      | { __typename: 'BttScapegoatPicker', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { termId: number } | null }
      | { __typename: 'BttTechVerdictCard', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordion', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionHeading', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAccordionPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreArchives', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAudio', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreAvatar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButton', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreButtons', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCalendar', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCategories', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCode', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreColumn', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentEditLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentReplyLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCommentsTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreCover', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreDetails', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreEmbed', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFile', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFootnotes', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreFreeform', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGallery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHeading', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null, level: number } | null }
      | { __typename: 'CoreHomeLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreHtml', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreIcon', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreImage', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { id: number | null, url: string | null, alt: string, caption: string | null, sizeSlug: string | null } | null }
      | { __typename: 'CoreLatestComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLatestPosts', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreLegacyWidget', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreList', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { ordered: boolean, values: string } | null }
      | { __typename: 'CoreListItem', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CoreLoginout', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMath', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMediaText', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMissing', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigation', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationOverlayClose', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNavigationSubmenu', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreNextpage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePageListItem', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreParagraph', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { content: string | null } | null }
      | { __typename: 'CorePattern', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylist', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePlaylistTrack', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthor', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorBiography', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostAuthorName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostComments', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsForm', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostCommentsLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostContent', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostDate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostExcerpt', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostFeaturedImage', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostNavigationLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTerms', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTimeToRead', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePostTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePreformatted', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CorePullquote', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryNoResults', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPagination', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNext', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationNumbers', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryPaginationPrevious', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQueryTotal', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreQuote', clientId: string | null, parentClientId: string | null, name: string | null, attributes: { citation: string | null } | null }
      | { __typename: 'CoreReadMore', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreRss', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSearch', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSeparator', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreShortcode', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteLogo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTagline', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSiteTitle', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLink', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSocialLinks', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreSpacer', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabList', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanel', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabPanels', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTable', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTabs', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTagCloud', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTemplatePart', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermCount', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermDescription', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermName', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermTemplate', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTermsQuery', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreTextColumns', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVerse', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreVideo', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'CoreWidgetGroup', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'PolylangNavigationLanguageSwitcher', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastFaqBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastHowToBlock', clientId: string | null, parentClientId: string | null, name: string | null }
      | { __typename: 'YoastSeoBreadcrumbs', clientId: string | null, parentClientId: string | null, name: string | null }
     | null> | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null, translations: Array<{ uri: string | null, slug: string | null, language: { code: LanguageCodeEnum | null, slug: string | null } | null } | null> | null } | null };

export type ReviewSlugsQueryVariables = Exact<{
  first: number;
  language: LanguageCodeFilterEnum;
}>;


export type ReviewSlugsQuery = { techReviews: { nodes: Array<{ slug: string | null, modifiedGmt: string | null }> } | null };

export type ScapegoatLeaderboardQueryVariables = Exact<{
  first: number;
}>;


export type ScapegoatLeaderboardQuery = { scapegoats: { nodes: Array<{ id: string, name: string | null, slug: string | null, count: number | null, scapegoatProfile: { tagline: string | null, defensiveness: number | null } | null }> } | null };

export type ScapegoatByIdQueryVariables = Exact<{
  id: string | number;
}>;


export type ScapegoatByIdQuery = { scapegoat: { id: string, name: string | null, slug: string | null, count: number | null, scapegoatProfile: { tagline: string | null, defensiveness: number | null } | null } | null };

export type ScapegoatSlugsQueryVariables = Exact<{
  first: number;
}>;


export type ScapegoatSlugsQuery = { scapegoats: { nodes: Array<{ slug: string | null }> } | null };

export type ScapegoatBySlugQueryVariables = Exact<{
  slug: string | number;
  first: number;
}>;


export type ScapegoatBySlugQuery = { scapegoat: { id: string, name: string | null, slug: string | null, count: number | null, scapegoatProfile: { tagline: string | null, defensiveness: number | null, officialExcuse: string | null, firstBlamedOn: string | null, isSentient: boolean | null } | null, incidents: { nodes: Array<{ id: string, title: string | null, slug: string | null, date: string | null, severities: { nodes: Array<{ name: string | null, slug: string | null }> } | null, scapegoats: { nodes: Array<{ name: string | null, slug: string | null }> } | null, incidentDetails: { downtimeMinutes: number | null, environment: IncidentEnvironment | null } | null }> } | null } | null };

export type SiteChromeQueryVariables = Exact<{ [key: string]: never; }>;


export type SiteChromeQuery = { generalSettings: { title: string | null, description: string | null } | null, siteSettings: { siteChrome: { siteTagline: string | null, primaryCtaLabel: string | null, primaryCtaUrl: string | null, incidentSubmissionOpen: boolean | null, footerBlurb: string | null, socialLinks: Array<{ network: Array<string | null> | null, url: string | null } | null> | null } | null } | null };

export const IncidentCardFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"IncidentCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"severities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"incidentDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downtimeMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"environment"}}]}}]}}]} as unknown as DocumentNode<IncidentCardFieldsFragment, unknown>;
export const EditorBlocksFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EditorBlocks"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"NodeWithEditorBlocks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"editorBlocks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"flat"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"clientId"}},{"kind":"Field","name":{"kind":"Name","value":"parentClientId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreParagraph"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreHeading"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ordered"}},{"kind":"Field","name":{"kind":"Name","value":"values"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreListItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"citation"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreCode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreImage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"caption"}},{"kind":"Field","name":{"kind":"Name","value":"sizeSlug"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentCallout"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"severity"}},{"kind":"Field","name":{"kind":"Name","value":"incidentSlug"}},{"kind":"Field","name":{"kind":"Name","value":"headline"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"tone"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttBlameQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribution"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttScapegoatPicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"termId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentTicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"severities"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttHobtCta"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"href"}},{"kind":"Field","name":{"kind":"Name","value":"variant"}},{"kind":"Field","name":{"kind":"Name","value":"leadSource"}}]}}]}}]}}]}}]} as unknown as DocumentNode<EditorBlocksFragment, unknown>;
export const IncidentDetailFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"IncidentDetailFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"IncidentCardFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"EditorBlocks"}},{"kind":"Field","name":{"kind":"Name","value":"incidentDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"occurredAt"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedCostUsd"}},{"kind":"Field","name":{"kind":"Name","value":"resolutionStatus"}},{"kind":"Field","name":{"kind":"Name","value":"blameConfidence"}},{"kind":"Field","name":{"kind":"Name","value":"stackTrace"}},{"kind":"Field","name":{"kind":"Name","value":"reporterDisplayName"}},{"kind":"Field","name":{"kind":"Name","value":"isVerified"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"IncidentCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"severities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"incidentDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downtimeMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"environment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EditorBlocks"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"NodeWithEditorBlocks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"editorBlocks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"flat"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"clientId"}},{"kind":"Field","name":{"kind":"Name","value":"parentClientId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreParagraph"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreHeading"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ordered"}},{"kind":"Field","name":{"kind":"Name","value":"values"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreListItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"citation"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreCode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreImage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"caption"}},{"kind":"Field","name":{"kind":"Name","value":"sizeSlug"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentCallout"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"severity"}},{"kind":"Field","name":{"kind":"Name","value":"incidentSlug"}},{"kind":"Field","name":{"kind":"Name","value":"headline"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"tone"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttBlameQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribution"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttScapegoatPicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"termId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentTicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"severities"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttHobtCta"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"href"}},{"kind":"Field","name":{"kind":"Name","value":"variant"}},{"kind":"Field","name":{"kind":"Name","value":"leadSource"}}]}}]}}]}}]}}]} as unknown as DocumentNode<IncidentDetailFieldsFragment, unknown>;
export const MediaFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}}]} as unknown as DocumentNode<MediaFieldsFragment, unknown>;
export const PostCardFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PostCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Post"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"excerpt"}},{"kind":"Field","name":{"kind":"Name","value":"featuredImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}}]} as unknown as DocumentNode<PostCardFieldsFragment, unknown>;
export const SeoFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SeoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContentNode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"seo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"metaDesc"}},{"kind":"Field","name":{"kind":"Name","value":"canonical"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNoindex"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNofollow"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphTitle"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphDescription"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}}]} as unknown as DocumentNode<SeoFieldsFragment, unknown>;
export const TechReviewCardFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TechReviewCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TechReview"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"featuredImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"techReviewFields"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"companyName"}},{"kind":"Field","name":{"kind":"Name","value":"ratingOverall"}},{"kind":"Field","name":{"kind":"Name","value":"verdict"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}}]} as unknown as DocumentNode<TechReviewCardFieldsFragment, unknown>;
export const TranslationFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TranslationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]} as unknown as DocumentNode<TranslationFieldsFragment, unknown>;
export const PostTranslationFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PostTranslationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Post"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]} as unknown as DocumentNode<PostTranslationFieldsFragment, unknown>;
export const TechReviewTranslationFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TechReviewTranslationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TechReview"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]} as unknown as DocumentNode<TechReviewTranslationFieldsFragment, unknown>;
export const PageTranslationFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageTranslationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Page"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]} as unknown as DocumentNode<PageTranslationFieldsFragment, unknown>;
export const LoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Login"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"username"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"password"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"username"},"value":{"kind":"Variable","name":{"kind":"Name","value":"username"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"password"},"value":{"kind":"Variable","name":{"kind":"Name","value":"password"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"authToken"}},{"kind":"Field","name":{"kind":"Name","value":"refreshToken"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"databaseId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"roles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<LoginMutation, LoginMutationVariables>;
export const RefreshTokenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RefreshToken"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"refreshToken"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"refreshJwtAuthToken"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"jwtRefreshToken"},"value":{"kind":"Variable","name":{"kind":"Name","value":"refreshToken"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"authToken"}}]}}]}}]} as unknown as DocumentNode<RefreshTokenMutation, RefreshTokenMutationVariables>;
export const ViewerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Viewer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"viewer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"databaseId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"roles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}}]} as unknown as DocumentNode<ViewerQuery, ViewerQueryVariables>;
export const RegisterDeveloperDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RegisterDeveloper"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"email"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"displayName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"locale"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"registerDeveloper"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"email"},"value":{"kind":"Variable","name":{"kind":"Name","value":"email"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"displayName"},"value":{"kind":"Variable","name":{"kind":"Name","value":"displayName"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"locale"},"value":{"kind":"Variable","name":{"kind":"Name","value":"locale"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accepted"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]} as unknown as DocumentNode<RegisterDeveloperMutation, RegisterDeveloperMutationVariables>;
export const VerifyDeveloperDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"verifyDeveloper"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"password"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verifyDeveloper"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"password"},"value":{"kind":"Variable","name":{"kind":"Name","value":"password"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verified"}}]}}]}}]} as unknown as DocumentNode<VerifyDeveloperMutation, VerifyDeveloperMutationVariables>;
export const HobtPromoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"HobtPromo"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"uri"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"page"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"uri"}}},{"kind":"Argument","name":{"kind":"Name","value":"idType"},"value":{"kind":"EnumValue","value":"URI"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"EditorBlocks"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SeoFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageTranslationFields"}},{"kind":"Field","name":{"kind":"Name","value":"hobtPromo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"headline"}},{"kind":"Field","name":{"kind":"Name","value":"subheadline"}},{"kind":"Field","name":{"kind":"Name","value":"heroImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"priceUsd"}},{"kind":"Field","name":{"kind":"Name","value":"seatsLeft"}},{"kind":"Field","name":{"kind":"Name","value":"demoBookingUrl"}},{"kind":"Field","name":{"kind":"Name","value":"startNowUrl"}},{"kind":"Field","name":{"kind":"Name","value":"modules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"summary"}},{"kind":"Field","name":{"kind":"Name","value":"durationMinutes"}}]}},{"kind":"Field","name":{"kind":"Name","value":"testimonials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"quote"}},{"kind":"Field","name":{"kind":"Name","value":"author"}},{"kind":"Field","name":{"kind":"Name","value":"role"}},{"kind":"Field","name":{"kind":"Name","value":"avatar"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EditorBlocks"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"NodeWithEditorBlocks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"editorBlocks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"flat"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"clientId"}},{"kind":"Field","name":{"kind":"Name","value":"parentClientId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreParagraph"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreHeading"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ordered"}},{"kind":"Field","name":{"kind":"Name","value":"values"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreListItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"citation"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreCode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreImage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"caption"}},{"kind":"Field","name":{"kind":"Name","value":"sizeSlug"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentCallout"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"severity"}},{"kind":"Field","name":{"kind":"Name","value":"incidentSlug"}},{"kind":"Field","name":{"kind":"Name","value":"headline"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"tone"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttBlameQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribution"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttScapegoatPicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"termId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentTicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"severities"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttHobtCta"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"href"}},{"kind":"Field","name":{"kind":"Name","value":"variant"}},{"kind":"Field","name":{"kind":"Name","value":"leadSource"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SeoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContentNode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"seo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"metaDesc"}},{"kind":"Field","name":{"kind":"Name","value":"canonical"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNoindex"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNofollow"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphTitle"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphDescription"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageTranslationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Page"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]} as unknown as DocumentNode<HobtPromoQuery, HobtPromoQueryVariables>;
export const SubmitHobtLeadDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SubmitHobtLead"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SubmitHobtLeadInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"submitHobtLead"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accepted"}}]}}]}}]} as unknown as DocumentNode<SubmitHobtLeadMutation, SubmitHobtLeadMutationVariables>;
export const IncidentsListDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"IncidentsList"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeFilterEnum"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"search"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"incidents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"search"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"orderby"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"field"},"value":{"kind":"EnumValue","value":"DATE"}},{"kind":"ObjectField","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"DESC"}}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"IncidentCardFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"IncidentCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"severities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"incidentDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downtimeMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"environment"}}]}}]}}]} as unknown as DocumentNode<IncidentsListQuery, IncidentsListQueryVariables>;
export const IncidentBySlugDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"IncidentBySlug"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"slug"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"asPreview"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"incident"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"slug"}}},{"kind":"Argument","name":{"kind":"Name","value":"idType"},"value":{"kind":"EnumValue","value":"SLUG"}},{"kind":"Argument","name":{"kind":"Name","value":"asPreview"},"value":{"kind":"Variable","name":{"kind":"Name","value":"asPreview"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"IncidentDetailFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SeoFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"TranslationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"IncidentCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"severities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"incidentDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downtimeMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"environment"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EditorBlocks"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"NodeWithEditorBlocks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"editorBlocks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"flat"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"clientId"}},{"kind":"Field","name":{"kind":"Name","value":"parentClientId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreParagraph"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreHeading"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ordered"}},{"kind":"Field","name":{"kind":"Name","value":"values"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreListItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"citation"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreCode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreImage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"caption"}},{"kind":"Field","name":{"kind":"Name","value":"sizeSlug"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentCallout"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"severity"}},{"kind":"Field","name":{"kind":"Name","value":"incidentSlug"}},{"kind":"Field","name":{"kind":"Name","value":"headline"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"tone"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttBlameQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribution"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttScapegoatPicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"termId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentTicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"severities"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttHobtCta"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"href"}},{"kind":"Field","name":{"kind":"Name","value":"variant"}},{"kind":"Field","name":{"kind":"Name","value":"leadSource"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"IncidentDetailFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"IncidentCardFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"EditorBlocks"}},{"kind":"Field","name":{"kind":"Name","value":"incidentDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"occurredAt"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedCostUsd"}},{"kind":"Field","name":{"kind":"Name","value":"resolutionStatus"}},{"kind":"Field","name":{"kind":"Name","value":"blameConfidence"}},{"kind":"Field","name":{"kind":"Name","value":"stackTrace"}},{"kind":"Field","name":{"kind":"Name","value":"reporterDisplayName"}},{"kind":"Field","name":{"kind":"Name","value":"isVerified"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SeoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContentNode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"seo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"metaDesc"}},{"kind":"Field","name":{"kind":"Name","value":"canonical"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNoindex"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNofollow"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphTitle"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphDescription"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TranslationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]} as unknown as DocumentNode<IncidentBySlugQuery, IncidentBySlugQueryVariables>;
export const IncidentSlugsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"IncidentSlugs"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeFilterEnum"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"incidents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"modifiedGmt"}}]}}]}}]}}]} as unknown as DocumentNode<IncidentSlugsQuery, IncidentSlugsQueryVariables>;
export const HomepageFeedsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"HomepageFeeds"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"featuredCount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"recentCount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeFilterEnum"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","alias":{"kind":"Name","value":"catastrophic"},"name":{"kind":"Name","value":"incidents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"featuredCount"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"severityIn"},"value":{"kind":"ListValue","values":[{"kind":"StringValue","value":"s1-catastrophic","block":false}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"IncidentCardFields"}}]}}]}},{"kind":"Field","alias":{"kind":"Name","value":"recent"},"name":{"kind":"Name","value":"incidents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"recentCount"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"IncidentCardFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"IncidentCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"severities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"incidentDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downtimeMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"environment"}}]}}]}}]} as unknown as DocumentNode<HomepageFeedsQuery, HomepageFeedsQueryVariables>;
export const IncidentTickerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"IncidentTicker"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeFilterEnum"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"severities"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"incidents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"orderby"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"field"},"value":{"kind":"EnumValue","value":"DATE"}},{"kind":"ObjectField","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"DESC"}}]}},{"kind":"ObjectField","name":{"kind":"Name","value":"severityIn"},"value":{"kind":"Variable","name":{"kind":"Name","value":"severities"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"IncidentCardFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"IncidentCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"severities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"incidentDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downtimeMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"environment"}}]}}]}}]} as unknown as DocumentNode<IncidentTickerQuery, IncidentTickerQueryVariables>;
export const IncidentTermOptionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"IncidentTermOptions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"hideEmpty"},"value":{"kind":"BooleanValue","value":false}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"severities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"10"}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"hideEmpty"},"value":{"kind":"BooleanValue","value":false}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<IncidentTermOptionsQuery, IncidentTermOptionsQueryVariables>;
export const CreateIncidentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateIncident"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateIncidentInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createIncident"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"incident"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"databaseId"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"status"}}]}}]}}]}}]} as unknown as DocumentNode<CreateIncidentMutation, CreateIncidentMutationVariables>;
export const MediaItemByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MediaItemById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mediaItem"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"idType"},"value":{"kind":"EnumValue","value":"DATABASE_ID"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}}]} as unknown as DocumentNode<MediaItemByIdQuery, MediaItemByIdQueryVariables>;
export const PrimaryMenuDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PrimaryMenu"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"menuItems"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"location"},"value":{"kind":"EnumValue","value":"PRIMARY"}}]}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"50"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"parentId"}},{"kind":"Field","name":{"kind":"Name","value":"order"}},{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"target"}}]}}]}}]}}]} as unknown as DocumentNode<PrimaryMenuQuery, PrimaryMenuQueryVariables>;
export const PageByUriDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageByUri"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"uri"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"page"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"uri"}}},{"kind":"Argument","name":{"kind":"Name","value":"idType"},"value":{"kind":"EnumValue","value":"URI"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"EditorBlocks"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SeoFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageTranslationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EditorBlocks"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"NodeWithEditorBlocks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"editorBlocks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"flat"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"clientId"}},{"kind":"Field","name":{"kind":"Name","value":"parentClientId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreParagraph"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreHeading"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ordered"}},{"kind":"Field","name":{"kind":"Name","value":"values"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreListItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"citation"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreCode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreImage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"caption"}},{"kind":"Field","name":{"kind":"Name","value":"sizeSlug"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentCallout"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"severity"}},{"kind":"Field","name":{"kind":"Name","value":"incidentSlug"}},{"kind":"Field","name":{"kind":"Name","value":"headline"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"tone"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttBlameQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribution"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttScapegoatPicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"termId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentTicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"severities"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttHobtCta"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"href"}},{"kind":"Field","name":{"kind":"Name","value":"variant"}},{"kind":"Field","name":{"kind":"Name","value":"leadSource"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SeoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContentNode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"seo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"metaDesc"}},{"kind":"Field","name":{"kind":"Name","value":"canonical"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNoindex"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNofollow"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphTitle"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphDescription"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageTranslationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Page"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]} as unknown as DocumentNode<PageByUriQuery, PageByUriQueryVariables>;
export const PageUrisDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageUris"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeFilterEnum"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pages"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"modifiedGmt"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"uri"}}]}}]}}]}}]}}]} as unknown as DocumentNode<PageUrisQuery, PageUrisQueryVariables>;
export const PostsListDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PostsList"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeFilterEnum"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"posts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"orderby"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"field"},"value":{"kind":"EnumValue","value":"DATE"}},{"kind":"ObjectField","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"DESC"}}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PostCardFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PostCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Post"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"excerpt"}},{"kind":"Field","name":{"kind":"Name","value":"featuredImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}}]} as unknown as DocumentNode<PostsListQuery, PostsListQueryVariables>;
export const PostBySlugDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PostBySlug"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"slug"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"asPreview"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"post"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"slug"}}},{"kind":"Argument","name":{"kind":"Name","value":"idType"},"value":{"kind":"EnumValue","value":"SLUG"}},{"kind":"Argument","name":{"kind":"Name","value":"asPreview"},"value":{"kind":"Variable","name":{"kind":"Name","value":"asPreview"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PostCardFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SeoFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"EditorBlocks"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"PostTranslationFields"}},{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"dateGmt"}},{"kind":"Field","name":{"kind":"Name","value":"modifiedGmt"}},{"kind":"Field","name":{"kind":"Name","value":"author"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PostCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Post"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"excerpt"}},{"kind":"Field","name":{"kind":"Name","value":"featuredImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SeoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContentNode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"seo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"metaDesc"}},{"kind":"Field","name":{"kind":"Name","value":"canonical"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNoindex"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNofollow"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphTitle"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphDescription"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EditorBlocks"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"NodeWithEditorBlocks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"editorBlocks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"flat"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"clientId"}},{"kind":"Field","name":{"kind":"Name","value":"parentClientId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreParagraph"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreHeading"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ordered"}},{"kind":"Field","name":{"kind":"Name","value":"values"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreListItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"citation"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreCode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreImage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"caption"}},{"kind":"Field","name":{"kind":"Name","value":"sizeSlug"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentCallout"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"severity"}},{"kind":"Field","name":{"kind":"Name","value":"incidentSlug"}},{"kind":"Field","name":{"kind":"Name","value":"headline"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"tone"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttBlameQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribution"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttScapegoatPicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"termId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentTicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"severities"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttHobtCta"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"href"}},{"kind":"Field","name":{"kind":"Name","value":"variant"}},{"kind":"Field","name":{"kind":"Name","value":"leadSource"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PostTranslationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Post"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]} as unknown as DocumentNode<PostBySlugQuery, PostBySlugQueryVariables>;
export const PostsSlugDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PostsSlug"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeFilterEnum"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"posts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"modifiedGmt"}}]}}]}}]}}]} as unknown as DocumentNode<PostsSlugQuery, PostsSlugQueryVariables>;
export const ReviewsListDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ReviewsList"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeFilterEnum"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"techReviews"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TechReviewCardFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TechReviewCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TechReview"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"featuredImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"techReviewFields"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"companyName"}},{"kind":"Field","name":{"kind":"Name","value":"ratingOverall"}},{"kind":"Field","name":{"kind":"Name","value":"verdict"}}]}}]}}]} as unknown as DocumentNode<ReviewsListQuery, ReviewsListQueryVariables>;
export const ReviewBySlugDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ReviewBySlug"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"slug"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"asPreview"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"techReview"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"slug"}}},{"kind":"Argument","name":{"kind":"Name","value":"idType"},"value":{"kind":"EnumValue","value":"SLUG"}},{"kind":"Argument","name":{"kind":"Name","value":"asPreview"},"value":{"kind":"Variable","name":{"kind":"Name","value":"asPreview"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TechReviewCardFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"SeoFields"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"EditorBlocks"}},{"kind":"FragmentSpread","name":{"kind":"Name","value":"TechReviewTranslationFields"}},{"kind":"Field","name":{"kind":"Name","value":"techReviewFields"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ratingDx"}},{"kind":"Field","name":{"kind":"Name","value":"ratingDocs"}},{"kind":"Field","name":{"kind":"Name","value":"ratingIncidentResponse"}},{"kind":"Field","name":{"kind":"Name","value":"reviewedAt"}},{"kind":"Field","name":{"kind":"Name","value":"companyName"}},{"kind":"Field","name":{"kind":"Name","value":"pros"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"item"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cons"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"item"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MediaFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MediaItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"altText"}},{"kind":"Field","name":{"kind":"Name","value":"sourceUrl"}},{"kind":"Field","name":{"kind":"Name","value":"mediaDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"width"}},{"kind":"Field","name":{"kind":"Name","value":"height"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TechReviewCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TechReview"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"featuredImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"techReviewFields"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"companyName"}},{"kind":"Field","name":{"kind":"Name","value":"ratingOverall"}},{"kind":"Field","name":{"kind":"Name","value":"verdict"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"SeoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContentNode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"seo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"metaDesc"}},{"kind":"Field","name":{"kind":"Name","value":"canonical"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNoindex"}},{"kind":"Field","name":{"kind":"Name","value":"metaRobotsNofollow"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphTitle"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphDescription"}},{"kind":"Field","name":{"kind":"Name","value":"opengraphImage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MediaFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EditorBlocks"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"NodeWithEditorBlocks"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"editorBlocks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"flat"},"value":{"kind":"BooleanValue","value":true}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"clientId"}},{"kind":"Field","name":{"kind":"Name","value":"parentClientId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreParagraph"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreHeading"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreList"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"ordered"}},{"kind":"Field","name":{"kind":"Name","value":"values"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreListItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"citation"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreCode"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"content"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CoreImage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"alt"}},{"kind":"Field","name":{"kind":"Name","value":"caption"}},{"kind":"Field","name":{"kind":"Name","value":"sizeSlug"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentCallout"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"severity"}},{"kind":"Field","name":{"kind":"Name","value":"incidentSlug"}},{"kind":"Field","name":{"kind":"Name","value":"headline"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"tone"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttBlameQuote"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribution"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttScapegoatPicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"termId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttIncidentTicker"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"severities"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BttHobtCta"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"label"}},{"kind":"Field","name":{"kind":"Name","value":"href"}},{"kind":"Field","name":{"kind":"Name","value":"variant"}},{"kind":"Field","name":{"kind":"Name","value":"leadSource"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TechReviewTranslationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TechReview"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"uri"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]} as unknown as DocumentNode<ReviewBySlugQuery, ReviewBySlugQueryVariables>;
export const ReviewSlugsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ReviewSlugs"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"language"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeFilterEnum"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"techReviews"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}},{"kind":"ObjectField","name":{"kind":"Name","value":"language"},"value":{"kind":"Variable","name":{"kind":"Name","value":"language"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"modifiedGmt"}}]}}]}}]}}]} as unknown as DocumentNode<ReviewSlugsQuery, ReviewSlugsQueryVariables>;
export const ScapegoatLeaderboardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ScapegoatLeaderboard"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"orderby"},"value":{"kind":"EnumValue","value":"COUNT"}},{"kind":"ObjectField","name":{"kind":"Name","value":"order"},"value":{"kind":"EnumValue","value":"DESC"}},{"kind":"ObjectField","name":{"kind":"Name","value":"hideEmpty"},"value":{"kind":"BooleanValue","value":false}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"scapegoatProfile"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"defensiveness"}}]}}]}}]}}]}}]} as unknown as DocumentNode<ScapegoatLeaderboardQuery, ScapegoatLeaderboardQueryVariables>;
export const ScapegoatByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ScapegoatById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"scapegoat"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"idType"},"value":{"kind":"EnumValue","value":"DATABASE_ID"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"scapegoatProfile"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"defensiveness"}}]}}]}}]}}]} as unknown as DocumentNode<ScapegoatByIdQuery, ScapegoatByIdQueryVariables>;
export const ScapegoatSlugsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ScapegoatSlugs"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"hideEmpty"},"value":{"kind":"BooleanValue","value":false}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]}}]} as unknown as DocumentNode<ScapegoatSlugsQuery, ScapegoatSlugsQueryVariables>;
export const ScapegoatBySlugDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ScapegoatBySlug"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"slug"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"scapegoat"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"slug"}}},{"kind":"Argument","name":{"kind":"Name","value":"idType"},"value":{"kind":"EnumValue","value":"SLUG"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"scapegoatProfile"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"defensiveness"}},{"kind":"Field","name":{"kind":"Name","value":"officialExcuse"}},{"kind":"Field","name":{"kind":"Name","value":"firstBlamedOn"}},{"kind":"Field","name":{"kind":"Name","value":"isSentient"}}]}},{"kind":"Field","name":{"kind":"Name","value":"incidents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"status"},"value":{"kind":"EnumValue","value":"PUBLISH"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"IncidentCardFields"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"IncidentCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Incident"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"severities"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"scapegoats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nodes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"incidentDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"downtimeMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"environment"}}]}}]}}]} as unknown as DocumentNode<ScapegoatBySlugQuery, ScapegoatBySlugQueryVariables>;
export const SiteChromeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"SiteChrome"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"generalSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}},{"kind":"Field","name":{"kind":"Name","value":"siteSettings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"siteChrome"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"siteTagline"}},{"kind":"Field","name":{"kind":"Name","value":"primaryCtaLabel"}},{"kind":"Field","name":{"kind":"Name","value":"primaryCtaUrl"}},{"kind":"Field","name":{"kind":"Name","value":"incidentSubmissionOpen"}},{"kind":"Field","name":{"kind":"Name","value":"footerBlurb"}},{"kind":"Field","name":{"kind":"Name","value":"socialLinks"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"network"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}}]}}]}}]} as unknown as DocumentNode<SiteChromeQuery, SiteChromeQueryVariables>;
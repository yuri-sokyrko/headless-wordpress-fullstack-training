// Generated output lands in src/gql/ and is NEVER hand-edited.
// Regenerate with `npm run codegen`. Verify with `npm run codegen:check`.
// Refresh the schema itself with `npm run schema:pull` — a deliberate, reviewed action.
import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,

  // A FILE, not an endpoint. WordPress owns the schema, so the snapshot lives with
  // WordPress; this reaches across the repository. There is no schema.graphql under
  // next-app/, and CI therefore needs no WordPress, no database and no credential.
  schema: '../wordpress-headless/schema.graphql',

  // Both document styles are scanned: .graphql files (this course's choice) and
  // graphql() calls inside TS/TSX. The negation stops codegen reading its own output.
  documents: ['src/**/*.graphql', 'src/**/*.{ts,tsx}', '!src/gql/**/*'],

  // The first run happens before any document exists. Without this it exits non-zero.
  ignoreNoDocuments: true,

  generates: {
    './src/gql/': {
      preset: 'client',
      presetConfig: {
        fragmentMasking: false,
      },
    },
  },

  config: {
    // `verbatimModuleSyntax` has been on since Lesson 07.3: a type-only import must
    // say so, or it survives into the emitted JavaScript.
    useTypeImports: true,

    // Enums as string-literal unions, not TypeScript `enum` declarations.
    // Lesson 20.2. Three reasons, in order of weight: a union is assignable from
    // a literal (`'DE'`), so the locale mapper needs no runtime import; a TS enum
    // is a *value*, so importing one drags generated code into whatever bundle
    // imports it; and a union is erased at compile time, which matters for a file
    // a Client Component may touch.
    enumsAsTypes: true,
  },
};

export default config;

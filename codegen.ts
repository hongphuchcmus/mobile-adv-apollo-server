import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: "src/schema.gql",
  generates: {
    "src/generated/graphql.ts": {
      plugins: ["typescript", "typescript-resolvers"],
      config: {
        contextType: "../index.js#Context",
      },
    },
    "../apollo-client/generated/graphql.ts": {
      plugins: ["typescript"],
    },
  },
  hooks: {
    afterAllFileWrite: [
      "echo 'Copying schema to Apollo Client...'",
      "sh -c 'cp src/schema.gql ../apollo-client && cp src/generated/graphql.ts ../apollo-client/generated/graphql.ts'",
    ],
  },
};

export default config;

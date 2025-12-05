import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { readFileSync } from "fs";
import { verifyToken } from "./auth/index.js";
import resolvers from "./resolvers/index.js";

const typeDefs = readFileSync("./src/schema.gql", { encoding: "utf-8" });

export interface Context {
  user?: {
    id: number;
    role: string;
  };
}

const server = new ApolloServer<Context>({
  typeDefs,
  resolvers,
});

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
  context: async ({ req }) => {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";

    const userAuthenPayload = verifyToken(token);

    return { user: userAuthenPayload };
  },
});

console.log(`Server ready at: ${url}`);

import { Resolvers } from "../generated/graphql.js";
import Mutation from "./mutations.js";
import Query from "./queries.js";

const resolvers: Resolvers = {
  Query,
  Mutation,
  LoginResponse: {
    __resolveType(obj) {
      if (obj.success) {
        return "LoginSuccess";
      }
      return "LoginError";
    },
  },
  CartUpdateResponse: {
    __resolveType(obj) {
      if (obj.success) {
        return "CartUpdateSuccess";
      }
      return "CartUpdateError";
    },
  },
};

export default resolvers;

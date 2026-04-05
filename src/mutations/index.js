import { githubMutations } from "./github.js";
import { wikipediaMutations } from "./wikipedia.js";

export const mutationRegistry = {
  wikipedia: wikipediaMutations,
  github: githubMutations
};

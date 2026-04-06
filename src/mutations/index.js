import { githubMutations } from "./github.js";
import { habrMutations } from "./habr.js";
import { mdnMutations } from "./mdn.js";
import { pypiMutations } from "./pypi.js";
import { wikipediaMutations } from "./wikipedia.js";

export const mutationRegistry = {
  wikipedia: wikipediaMutations,
  github: githubMutations,
  habr: habrMutations,
  mdn: mdnMutations,
  pypi: pypiMutations
};

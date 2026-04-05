import { parseGithubFragile } from "./github/fragile.js";
import { parseGithubResilient } from "./github/resilient.js";
import { parseWikipediaFragile } from "./wikipedia/fragile.js";
import { parseWikipediaResilient } from "./wikipedia/resilient.js";

export const parserRegistry = {
  wikipedia: {
    fragile: parseWikipediaFragile,
    resilient: parseWikipediaResilient
  },
  github: {
    fragile: parseGithubFragile,
    resilient: parseGithubResilient
  }
};

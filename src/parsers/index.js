import { parseGithubFragile } from "./github/fragile.js";
import { parseGithubIntermediate } from "./github/intermediate.js";
import { parseGithubResilient } from "./github/resilient.js";
import { parseHabrFragile } from "./habr/fragile.js";
import { parseHabrIntermediate } from "./habr/intermediate.js";
import { parseHabrResilient } from "./habr/resilient.js";
import { parseMdnFragile } from "./mdn/fragile.js";
import { parseMdnIntermediate } from "./mdn/intermediate.js";
import { parseMdnResilient } from "./mdn/resilient.js";
import { parsePypiFragile } from "./pypi/fragile.js";
import { parsePypiIntermediate } from "./pypi/intermediate.js";
import { parsePypiResilient } from "./pypi/resilient.js";
import { parseWikipediaFragile } from "./wikipedia/fragile.js";
import { parseWikipediaIntermediate } from "./wikipedia/intermediate.js";
import { parseWikipediaResilient } from "./wikipedia/resilient.js";

export const parserRegistry = {
  wikipedia: {
    fragile: parseWikipediaFragile,
    intermediate: parseWikipediaIntermediate,
    resilient: parseWikipediaResilient
  },
  github: {
    fragile: parseGithubFragile,
    intermediate: parseGithubIntermediate,
    resilient: parseGithubResilient
  },
  habr: {
    fragile: parseHabrFragile,
    intermediate: parseHabrIntermediate,
    resilient: parseHabrResilient
  },
  mdn: {
    fragile: parseMdnFragile,
    intermediate: parseMdnIntermediate,
    resilient: parseMdnResilient
  },
  pypi: {
    fragile: parsePypiFragile,
    intermediate: parsePypiIntermediate,
    resilient: parsePypiResilient
  }
};

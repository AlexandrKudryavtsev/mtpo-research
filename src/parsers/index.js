import { parseGithubFragile } from "./github/fragile.js";
import { parseGithubIntermediate } from "./github/intermediate.js";
import { parseGithubResilient } from "./github/resilient.js";
import { parseGithubTextAnchor } from "./github/text-anchor.js";
import { parseHabrFragile } from "./habr/fragile.js";
import { parseHabrIntermediate } from "./habr/intermediate.js";
import { parseHabrResilient } from "./habr/resilient.js";
import { parseHabrTextAnchor } from "./habr/text-anchor.js";
import { parseMdnFragile } from "./mdn/fragile.js";
import { parseMdnIntermediate } from "./mdn/intermediate.js";
import { parseMdnResilient } from "./mdn/resilient.js";
import { parseMdnTextAnchor } from "./mdn/text-anchor.js";
import { parsePypiFragile } from "./pypi/fragile.js";
import { parsePypiIntermediate } from "./pypi/intermediate.js";
import { parsePypiResilient } from "./pypi/resilient.js";
import { parsePypiTextAnchor } from "./pypi/text-anchor.js";
import { parseWikipediaFragile } from "./wikipedia/fragile.js";
import { parseWikipediaIntermediate } from "./wikipedia/intermediate.js";
import { parseWikipediaResilient } from "./wikipedia/resilient.js";
import { parseWikipediaTextAnchor } from "./wikipedia/text-anchor.js";

export const parserRegistry = {
  wikipedia: {
    fragile: parseWikipediaFragile,
    intermediate: parseWikipediaIntermediate,
    textAnchor: parseWikipediaTextAnchor,
    resilient: parseWikipediaResilient
  },
  github: {
    fragile: parseGithubFragile,
    intermediate: parseGithubIntermediate,
    textAnchor: parseGithubTextAnchor,
    resilient: parseGithubResilient
  },
  habr: {
    fragile: parseHabrFragile,
    intermediate: parseHabrIntermediate,
    textAnchor: parseHabrTextAnchor,
    resilient: parseHabrResilient
  },
  mdn: {
    fragile: parseMdnFragile,
    intermediate: parseMdnIntermediate,
    textAnchor: parseMdnTextAnchor,
    resilient: parseMdnResilient
  },
  pypi: {
    fragile: parsePypiFragile,
    intermediate: parsePypiIntermediate,
    textAnchor: parsePypiTextAnchor,
    resilient: parsePypiResilient
  }
};

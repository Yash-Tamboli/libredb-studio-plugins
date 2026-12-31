import type { Refinement } from "@libredb/provider-sdk/calls";

export type TransactionalDdlRefinement = Refinement["transactionalDdl"];

/** Even a recognised build must not mask an incompatible engine elsewhere in the response. */
const INCOMPATIBLE_SERVER_MARKER = /cockroachdb|yugabyte|-yb(?:-|\b)|risingwave|materialize/i;

const RELEASE = /\d+\.\d+(?:\.\d+)?/.source;
const NATIVE_VERSION_TAG = /(?:(?:Debian|Ubuntu|Raspbian) [0-9][0-9A-Za-z.+~:-]*|Homebrew|Postgres\.app|[0-9a-f]{7,40})/
  .source;

const UNIX_BUILD = / on [A-Za-z0-9_.-]+, compiled by \S[^,\r\n]*, (?:32|64)-bit/.source;
const WINDOWS_BUILD = /, compiled by Visual C\+\+ build \d+, (?:32|64)-bit/.source;
const NATIVE_POSTGRES_VERSION = new RegExp(
  `^PostgreSQL ${RELEASE}(?: \\(${NATIVE_VERSION_TAG}\\))?(?:${UNIX_BUILD}|${WINDOWS_BUILD})$`,
);

const PERCONA = `- Percona Server for PostgreSQL ${RELEASE}(?: - Percona Distribution)?`;
const ORIOLE = /OrioleDB beta \d+ PGTAG=[\w.-]+(?: [\w.-]+:[\w.+:-]+)*/.source;
const COMPATIBLE_VERSION = new RegExp(`^PostgreSQL ${RELEASE} (?:${PERCONA}|${ORIOLE})${UNIX_BUILD}$`);

// Greenplum and Cloudberry can append the compilation date and time to the usual Unix build.
const PRODUCT_BUILD =
  /(?:Greenplum Database|Apache Cloudberry|Cloudberry Database) \d+(?:\.\d+)+(?:[-+][\w.-]+)? build [\w.-]+/.source;
const COMPILED_ON = / compiled on [A-Z][a-z]{2} {1,2}\d{1,2} \d{4} \d{2}:\d{2}:\d{2}/.source;
const GREENPLUM_OR_CLOUDBERRY = new RegExp(
  `^PostgreSQL ${RELEASE} \\(${PRODUCT_BUILD}\\)${UNIX_BUILD}(?:${COMPILED_ON})?$`,
);

/** Control characters, including CR and LF, rejected anywhere in a recognized version string. */
const CONTROL_CHARACTER = /[\u0000-\u001f\u007f]/;

/**
 * Only a complete, recognised PostgreSQL build string keeps the manifest behaviour.
 * A server reporting the same text as PostgreSQL is indistinguishable here.
 * See docs/postgres.md for the rule and tests/unit/transactional-ddl.test.ts for sources.
 */
export function classifyTransactionalDdl(version: string | undefined): TransactionalDdlRefinement {
  if (typeof version !== "string" || CONTROL_CHARACTER.test(version) || INCOMPATIBLE_SERVER_MARKER.test(version)) {
    return "not-guaranteed";
  }
  // Product names belong in the release description, never in the target or compiler.
  const target = version.indexOf(" on ");
  if (target !== -1 && /greenplum|cloudberry|percona|orioledb/i.test(version.slice(target))) {
    return "not-guaranteed";
  }
  return NATIVE_POSTGRES_VERSION.test(version) ||
    COMPATIBLE_VERSION.test(version) ||
    GREENPLUM_OR_CLOUDBERRY.test(version)
    ? undefined
    : "not-guaranteed";
}

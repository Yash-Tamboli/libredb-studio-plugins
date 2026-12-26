import type { Refinement } from "@libredb/provider-sdk/calls";

export type TransactionalDdlRefinement = Refinement["transactionalDdl"];

/**
 * Known incompatible or non-stock PostgreSQL-wire product markers, checked across the entire string before any native
 * recognition rule so a `PostgreSQL ...` prefix cannot mask a fork or alternative engine.
 */
const INCOMPATIBLE_SERVER_MARKER = /cockroachdb|yugabyte|-yb(?:-|\b)|risingwave|materialize|cloudberry|greenplum/i;

/**
 * Packaging and hosted-build tags observed after the numeric version on verified native PostgreSQL builds.
 *
 * Arbitrary parentheticals are rejected so forked products such as `(Apache Cloudberry ...)` or
 * `(Greenplum Database ...)` cannot match the native rule.
 */
const NATIVE_VERSION_TAG =
  "(?:Debian [0-9][0-9A-Za-z.+~:-]*|Ubuntu [0-9][0-9A-Za-z.+~:-]*|Homebrew|Postgres\\.app|[0-9a-f]{7,40})";

/**
 * Verified stock PostgreSQL `version()` formats from PostgreSQL's `configure.ac`, `meson.build`, and MSVC builds:
 * - Unix/macOS/Linux: `PostgreSQL <version>[ (<tag>)] on <target>, compiled by <compiler>, <32|64>-bit`
 * - Windows MSVC: `PostgreSQL <version>[ (<tag>)], compiled by Visual C++ build <build>, <32|64>-bit`
 */
const NATIVE_POSTGRES_VERSION = new RegExp(
  `^PostgreSQL \\d+\\.\\d+(?:\\.\\d+)?(?: \\(${NATIVE_VERSION_TAG}\\))?(?: on [A-Za-z0-9_.-]+, compiled by \\S[^,\\r\\n]*, (?:32|64)-bit|, compiled by Visual C\\+\\+ build \\d+, (?:32|64)-bit)$`,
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
  return NATIVE_POSTGRES_VERSION.test(version) ? undefined : "not-guaranteed";
}

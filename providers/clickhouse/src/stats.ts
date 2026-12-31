/**
 * The statement's figures as the results panel shows them. The provider owns the labels, order and formatting; the
 * first three (rows read, bytes read, memory usage) are read inline, the rest only on hover. Elapsed time is already
 * the answer's `executionTimeMs`. A counter the server did not report is left out.
 */
import type { QueryStat } from "@libredb/provider-sdk/calls";
import { formatBytes } from "@libredb/provider-sdk/values";
import type { ClickHouseStatementStats } from "./transport";

/** A count as text with its thousands separated, the way the results panel writes numbers. */
function count(value: number): string {
  return value.toLocaleString("en-US");
}

/** A stated count: zero is left out (ClickHouse also writes it for unknown). */
function stated(value: number | undefined): value is number {
  return value !== undefined && value > 0;
}

/** The figures of one statement, in the order the results panel shows them: empty where the server reported none. */
export function statementStats(stats: ClickHouseStatementStats): QueryStat[] {
  const items: QueryStat[] = [];
  if (stated(stats.readRows)) {
    items.push({ key: "rowsRead", label: "Rows read", value: stats.readRows, unit: "rows", inline: true });
  }
  if (stated(stats.readBytes)) {
    items.push({ key: "bytesRead", label: "Bytes read", value: formatBytes(stats.readBytes), inline: true });
  }
  if (stated(stats.memoryUsageBytes)) {
    items.push({ key: "memoryUsage", label: "Memory usage", value: formatBytes(stats.memoryUsageBytes), inline: true });
  }
  if (stated(stats.resultRows)) {
    items.push({ key: "resultRows", label: "Result rows", value: stats.resultRows, unit: "rows" });
  }
  if (stated(stats.writtenRows)) {
    items.push({ key: "writtenRows", label: "Written rows", value: stats.writtenRows, unit: "rows" });
  }
  if (stated(stats.writtenBytes)) {
    items.push({ key: "writtenBytes", label: "Written bytes", value: formatBytes(stats.writtenBytes) });
  }
  if (stated(stats.totalRowsToRead)) {
    items.push({
      key: "totalRowsToRead",
      label: "Rows to read",
      value: stats.totalRowsToRead,
      unit: "rows",
      hint: "The rows the server expects the statement to read",
    });
  }
  if (stated(stats.rowsBeforeLimitAtLeast)) {
    items.push({
      key: "rowsBeforeLimit",
      label: "Rows before limit",
      value: stats.rowsBeforeLimitAtLeast,
      hint: `At least ${count(stats.rowsBeforeLimitAtLeast)} rows were counted before the LIMIT cut the result (an estimate)`,
    });
  }
  return items;
}

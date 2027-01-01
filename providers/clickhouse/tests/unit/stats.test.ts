/**
 * The statement's figures as the ClickHouse provider describes them for Studio's results panel: the provider owns
 * the labels, the order and the formatting, so Studio reads no ClickHouse counter in core.
 */
import { describe, expect, test } from "bun:test";
import { statementStats } from "../../src/stats";

describe("a statement's figures as the provider describes them", () => {
  test("describes every counter the server reported, in the order the panel shows them", () => {
    expect(
      statementStats({
        readRows: 2775,
        readBytes: 8388608,
        memoryUsageBytes: 1111711,
        resultRows: 100,
        writtenRows: 5,
        writtenBytes: 40,
        totalRowsToRead: 5000,
        rowsBeforeLimitAtLeast: 100000,
      }).map((stat) => stat.label),
    ).toEqual([
      "Rows read",
      "Bytes read",
      "Memory usage",
      "Result rows",
      "Written rows",
      "Written bytes",
      "Rows to read",
      "Rows before limit",
    ]);
  });

  test("marks the rows and bytes read and the memory used inline, and names the rows before a LIMIT after them", () => {
    const stats = statementStats({
      readRows: 2775,
      readBytes: 8388608,
      memoryUsageBytes: 1111711,
      rowsBeforeLimitAtLeast: 100000,
    });

    expect(stats.slice(0, 3)).toEqual([
      { key: "rowsRead", label: "Rows read", value: 2775, unit: "rows", inline: true },
      { key: "bytesRead", label: "Bytes read", value: "8 MB", inline: true },
      { key: "memoryUsage", label: "Memory usage", value: "1.06 MB", inline: true },
    ]);
    expect(stats[3]?.key).toBe("rowsBeforeLimit");
    expect(stats[3]?.label).toBe("Rows before limit");
    expect(stats[3]?.value).toBe(100000);
    expect(stats[3]?.hint).toContain("estimate");
    expect(stats[3]?.inline).toBeUndefined();
  });

  test("states only the figures the server reported: no zero for one it did not, and none for an empty summary", () => {
    expect(statementStats({ readRows: 1, readBytes: 1 })).toEqual([
      { key: "rowsRead", label: "Rows read", value: 1, unit: "rows", inline: true },
      { key: "bytesRead", label: "Bytes read", value: "1 B", inline: true },
    ]);
    expect(statementStats({})).toEqual([]);
    expect(
      statementStats({
        readRows: 0,
        readBytes: 0,
        memoryUsageBytes: 0,
        resultRows: 0,
        writtenRows: 0,
        writtenBytes: 0,
        totalRowsToRead: 0,
        rowsBeforeLimitAtLeast: 0,
      }),
    ).toEqual([]);
  });
});

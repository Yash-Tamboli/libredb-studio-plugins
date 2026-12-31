---
"@libredb/provider-sdk": minor
"@libredb/provider-clickhouse": minor
---

The console execute answer carries the statement's figures (`ExecuteAnswer.stats`): a bounded list of provider-described
items `{ key, label, value, unit?, hint? }`, with an optional `inline: true` marking the figures a person reads at a
glance, so the host and the UI render the figures a provider gives without knowing any engine's counters.
The ClickHouse provider describes its statement's rows and bytes read, memory usage of a write (ClickHouse 25.11+),
the result's rows, the written rows and bytes, the rows it expected to read and the rows before a LIMIT.

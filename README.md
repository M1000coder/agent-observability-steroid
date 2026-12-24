# Agent Observability Steroid

![Agent Observability Steroid](assets/hero.svg)

**Find the slow, expensive span in an agent trace — without uploading the trace.**

> Proof: waterfall timeline, p50–p99 latency, cost/token breakdowns by model and tool, critical path and anomaly detection, all parsed locally.
> **Try it: open `index.html`, paste a trace, open the slowest span.**

## Problem

When an agent run is slow, expensive or failing, the evidence is in its trace — but traces contain prompts and user data you should not paste into random websites, and hosted observability platforms are heavy when you just need an answer now.

## Result

A local-first trace and log analyzer: paste JSON spans, JSONL, OpenTelemetry-style exports or plain log lines and get a waterfall timeline, p50/p95/p99 latency, error rate, token and cost totals, breakdowns by operation/model/tool, critical path, anomaly flags and a filterable span explorer. Everything stays in your browser.

## Try it (30 seconds)

1. Open `index.html` — a sample agent trace is analyzed immediately.
2. Find the slow red/flagged span in the waterfall and the anomaly list.
3. Check the by-model table to see where tokens and cost went.
4. Paste your own trace (JSON, JSONL or log lines) and click **Analyze trace**.

No install, no account, no build step: open `index.html` in any modern browser. It works offline, stores data only in your browser's localStorage, and makes zero network calls.

## Features

- Parsers: JSON array/object, JSONL, OTel-style field names (spanId, parentSpanId, durationMs, usage), plain logs with key=value pairs
- Waterfall timeline with parent/child nesting and error highlighting
- Latency percentiles (p50/p90/p95/p99), mean, standard deviation
- Breakdowns by operation, model and tool: count, error rate, p50/p95, tokens, cost
- Critical path through the span tree; anomaly detection (mean+2σ / 3× median)
- Span search/filter, summary copy, spans JSON export, localStorage persistence
- Mobile + keyboard accessible, offline, zero network calls

## Import / export

Use the Export button to download your work as JSON and Import to restore it on any machine. Nothing is uploaded anywhere.

## Tests

```bash
node tests/test.js
```

The tests extract the real engine embedded in `index.html` and verify it directly — no duplicated logic.

## Honest limits

Analysis is descriptive, not causal: it shows where time, errors and money went, not why. It does not connect to tracing backends, stream live data, or send alerts. Timestamps and durations are treated as milliseconds — mixed units in the input will skew percentiles. The anomaly rule is a simple heuristic; tune your judgement to your workload.

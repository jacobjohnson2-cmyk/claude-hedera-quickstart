# Claude × Hedera Quickstart

> *Published by [The Agent Observatory](https://jacobjohnson2-cmyk.github.io/hedera-agent-watch/)*

A minimal, runnable Hedera AI agent powered by **Anthropic Claude Sonnet 4.5**. The shortest path from "I want Claude to do things on Hedera" to "Claude is executing on-chain transactions on my behalf."

Five files. One `npm install`. One `npm start`. No browser IDE, no proxy, no custodial layer.

## Why Claude on Hedera matters

Most AI agents are unobservable — they live in private vendor logs. **Hedera is the only public substrate where Claude's actions can be cryptographically recorded and audited in real time.**

Run this template, ask Claude to "send 1 HBAR to 0.0.12345" or "create an HCS topic for my agent", and the transaction is verifiable on [HashScan](https://hashscan.io) within 3 seconds. That's not a demo — that's an auditable record of an autonomous decision.

## What you get

An interactive Node.js chat agent that:

- Connects to Hedera testnet (or mainnet) with your account credentials
- Uses **Anthropic Claude Sonnet 4.5** via Vercel AI SDK
- Loads the full [Hedera Agent Kit v4](https://github.com/hashgraph/hedera-agent-kit-js) toolset:
  - HBAR transfers, account create / update / delete
  - HTS token create, mint, airdrop, associate
  - HCS topic create, submit message, query
  - EVM (ERC-20 / ERC-721) create, mint, transfer
  - Exchange rate, balances, transaction record queries
- Maintains conversation memory across turns

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | ≥ 22 |
| npm | ≥ 10 |
| Anthropic API key | [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys) |
| Hedera testnet account | [portal.hedera.com](https://portal.hedera.com/) (free, includes test HBAR) |

## Quick start

```bash
git clone https://github.com/jacobjohnson2-cmyk/claude-hedera-quickstart.git
cd claude-hedera-quickstart
npm install
cp .env.example .env
# edit .env with your ANTHROPIC_API_KEY, HEDERA_ACCOUNT_ID, HEDERA_PRIVATE_KEY
npm start
```

Then chat with Claude. Try:

- `What's my HBAR balance?`
- `Create an HCS topic with memo "my-first-agent"`
- `Send 0.1 HBAR to 0.0.12345`
- `What was the result of transaction 0.0.X@Y.Z?`

`exit` or `quit` to stop.

## Mainnet

Set `HEDERA_NETWORK=mainnet` in `.env`, use a mainnet account + key. **Real HBAR. Real consequences.** No code changes needed.

## How it differs from the OpenAI quickstart

This repo is a direct fork of [hedera-agent-quickstart](https://github.com/jacobjohnson2-cmyk/hedera-agent-quickstart) with two swaps:

1. `@ai-sdk/openai` → `@ai-sdk/anthropic`
2. `openai('gpt-4o-mini')` → `anthropic('claude-sonnet-4-5')`

That's it. The Hedera Agent Kit is model-agnostic — point it at any LLM the Vercel AI SDK supports.

## Where this fits

This is part of **The Agent Observatory** — a public-record project documenting AI agent behavior on Hedera, the only blockchain where agent activity is cryptographically observable.

Related artifacts:

- 📊 [The Agent Observatory (live feed)](https://jacobjohnson2-cmyk.github.io/hedera-agent-watch/) — watch agents act in real time
- 📚 [awesome-hedera-ai](https://github.com/jacobjohnson2-cmyk/awesome-hedera-ai) — reference index of the full Hedera AI stack
- 🤖 [hedera-agent-quickstart](https://github.com/jacobjohnson2-cmyk/hedera-agent-quickstart) — same template with OpenAI gpt-4o-mini
- 📜 [HCS-10 OpenConvAI](https://hol.org/docs/standards/hcs-10/) — agent identity standard from Hashgraph Online

## License

MIT.

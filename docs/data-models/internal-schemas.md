# Internal Data Schemas

This document maps the core internal TypeScript interfaces defining OpenClaw's unified data structure traversing the gateway.

## The Common Messaging Format (CMF)

Regardless of originating channel (Slack, Telegram, Discord), all data is parsed into a common denominator JSON schema to simplify routing logic.

### JSON Representation
```json
{
  "messageId": "msg_001_abc",
  "sessionId": "usr_992_xyz",
  "channelProtocol": "discord",
  "sourcePayload": {
    "rawText": "Hello OpenClaw",
    "attachments": [
       { "type": "image/jpeg", "url": "local-cache://image-01.jpg" }
    ]
  },
  "timestamp": 1710590000,
  "flags": {
    "isAutoReplyEligible": true,
    "hasMedia": true
  }
}
```

## Session Memory Schema (`src/memory/`, `src/sessions/`)

In-memory execution caches conversational state.

### `SessionState` interface
* `id: string` - Cryptographically unique deterministic ID.
* `createdAt: number` - Unix timestamp.
* `lastActive: number` - Used by Daemon to trigger TTL evictions.
* `contextBuffer: string[]` - An array of truncated prior interactions (limited by token window).
* `temporaryVariables: Map<string, string>` - Key/Value pairs assigned by active Plugins.

## Polling Settings (`poll-params.ts`)
Used exclusively by internal daemon trackers when fetching from async/remote APIs.

```json
{
  "pollIntervalMs": 5000,
  "maxRetries": 3,
  "backoffFactor": 1.5,
  "endpoint": "https://api.telegram.org/bot...",
  "lastCursor": "update_id_8172635"
}
```
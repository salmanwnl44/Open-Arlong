# Context Engine & Routing Lifecycle

The Context Engine (`src/context-engine/`) is the central orchestrator of OpenClaw. It manages message flow, parses conversational intents, injects past history, and routes augmented payloads to the underlying LLM interfaces.

## Request Lifecycle State Machine

Messages moving through the OpenClaw architecture follow a strict, non-blocking pipeline to ensure proper state mutation and memory safety.

```mermaid
stateDiagram-v2
    [*] --> Receiver: Incoming Message
    Receiver --> Tokenizer
    Tokenizer --> ContextInjector: Fetch Memory
    ContextInjector --> PluginHooks: Pre-LLM Event
    PluginHooks --> LLM_Interface
    LLM_Interface --> AutoReplyQueue
    AutoReplyQueue --> Transmitter
    Transmitter --> [*]: Outbound Message
```

### Component Details

1. **Receiver (`src/routing/`)**: 
   Normalizes protocol-specific messaging arrays (e.g., Discord or Slack payloads) into OpenClaw's internal `Message` schema.
2. **Tokenizer & Context Injector**: 
   Truncates historical context utilizing sliding-window mechanisms to remain within the model's maximum bounding token limits. Evicts oldest session strings dynamically.
3. **Plugin Hooks (`src/plugin-sdk/`)**: 
   Allows registered third-party plugins to intercept the text and adjust instructions on the fly.
4. **Auto-Reply Queue (`src/auto-reply/`)**: 
   Manages pacing and race-condition locks. Ensures that if an LLM generates a cascade of tokens or multi-part answers, the user receives them in an ordered, throttle-controlled manner (e.g., typing indicators).

## Core TypeScript APIs (Internal)

### The `ContextEngine` Class
Responsible for assembling the finalized prompt buffer.
* `buildContext(sessionId: string): Promise<ContextState>` - Aggregates prompt text + media embeddings.
* `pruneHistory(tokens: number): void` - Drops earliest unpinned context elements.

### The `SessionManager` Class
Maintains in-memory and on-disk references to the active conversational timeline.
* `ttl`: Determines inactivity auto-closure (defaults to 15 minutes).
* `evict(sessionId: string)`: Commits volatile state to persistent storage.

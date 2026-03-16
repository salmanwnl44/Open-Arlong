# Pairing Protocol & Handshake Security

OpenClaw enforces a local-first security boundary via strict pairing exchanges (`src/pairing/`). All interactions between the extension apps (iOS, macOS, Android, Web) and the `openclaw-gateway` must be cryptographically paired to prevent unauthorized local loopback sniffing.

## The Local Gateway Handshake

When a client application wishes to connect to the Gateway, it undergoes a zero-trust handshake. 

### Sequence Diagram

```mermaid
sequenceDiagram
    participant Client as Client UI (e.g. iOS)
    participant Gateway as openclaw-gateway
    participant DAEMON as Pairing Daemon

    Client->>Gateway: Initial Broadcast (Discovery Ping)
    Gateway-->>Client: Challenge Nonce generated
    Client->>Gateway: Challenge Response + Temporary PubKey
    Gateway->>DAEMON: Validate keys
    DAEMON-->>Gateway: Trust verified
    Gateway-->>Client: Session Secret + Short-lived Token
```

### Loopback Enforcement (`src/gateway/`)
By default, the gateway service binds **strictly to `loopback` (`127.0.0.1` / port `18789`)**. 
* Any requests originating outside the local machine without an pre-exchanged pairing token are rejected via HTTP `403`. 
* You can explicitly bypass this using `--bind 0.0.0.0` but this disables zero-trust validations and relies completely on network-level firewalling.

## Secret Hydration (`src/secrets/`)
API tokens and pairing keys are hydrated at runtime and **kept exclusively within memory buffers**. 
* OpenClaw does not expose user API keys (e.g., Discord or OpenAI tokens) to Node.js `process.env`.
* They are dynamically injected into active `ContextEngine` calls at execution time and purged immediately during garbage collection. 

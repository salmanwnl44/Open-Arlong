# Daemon & Background Operations

Behind the interactive CLI interface of OpenClaw lies a persistent Daemon (`src/daemon/`). This daemon manages all background execution, polling, memory sweeps, and independent plugin processes via a centralized internal event loop (`src/cron/`).

## Cron Loop Schedules

The Daemon runs a recursive event loop with pre-configured ticks for different operations:

### 1. Memory Garbage Collection (Every 5 minutes)
Located in `src/memory/` triggers.
* **Goal**: Scans active `SessionManager` arrays.
* **Action**: Offloads inactive sessions (no user interaction > 15 minutes) to disk and frees RAM.
* **Lock**: Employs a mutex so multiple agents don't prune overlapping states.

### 2. Zombie Process Cleanup (Every 60 seconds)
Located in `src/node-host/` process boundaries.
* **Goal**: Identifies orphaned plugin executions.
* **Action**: If a JITI-executed node plugin exceeds its maximum memory allocation (default 512MB) or block-chains the event loop for >10 seconds, it's sent `SIGKILL`. 
* **Fallback**: Generates an error in the UI indicating "Extension Worker Timeout".

### 3. Asynchronous Polls (`src/poll-params.ts`)
* Used for channels that don't support robust WebSockets or require fallback interval polling.

## Concurrency Limits & Thread Locks

* **Plugin Sandbox Limits (`canvas-host`, `node-host`)**: Each process runs in a sandboxed V8 isolate with a hard limit of `512MB` of RAM. If an integration module parses a massive schema improperly, only the worker dies—the ContextEngine lives on.
* **Auto-Reply Concurrency (`auto-reply/`)**: The auto-replier uses a single `Semaphore` per conversational `channel_id`. Only one generation stream writes to the websocket pipeline at any time.

## Starting & Stopping the Daemon
Standard deployment manages this via simple CLI calls:
```bash
openclaw daemon start  # Forks process tracking tree
openclaw daemon stop   # Graceful SIGTERM on running pipelines
openclaw status --deep   # Checks daemon pulse
```

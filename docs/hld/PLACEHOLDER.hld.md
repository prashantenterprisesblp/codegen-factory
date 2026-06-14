# HLD Template — name it `<system>.hld.md`

> Delete once you add a real HLD. The architecture rules here are propagated into
> CLAUDE.md so every agent obeys them.

## System context
What it does, who uses it, external systems it touches.

## Components
- `<component>` — responsibility, owns which LLD modules.

## Data flow
Brief description or diagram of the main request/data paths.

## Architecture rules (HARD — agents must not violate)
- Layering: e.g. `api -> service -> repository`; no skipping layers.
- Allowed dependencies between components.
- Cross-cutting: auth, error format, logging.

## Non-functional requirements
- Performance, security, availability targets.

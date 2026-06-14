# LLD Template — copy this per module, name it `<module>.lld.md`

> Delete this placeholder once you add real LLDs. The agents parse the three
> sections below, so keep the headings exactly.

## Module
`<module-name>` — one-line purpose.

## Contract (public interface — the agent MUST NOT change this)
```
# functions / endpoints / classes the module exposes, with signatures + types
# e.g.
# POST /api/orders { items: Item[] } -> 201 { orderId: string }
# createOrder(items: Item[]): Promise<Order>
```

## Dependencies
- Internal: `<other-module>` (which functions it calls)
- External: `<db / queue / 3rd-party API>`

## Acceptance Criteria (these BECOME the tests — be concrete)
1. Given <state>, when <action>, then <observable result>.
2. Edge case: <input> -> <expected handling>.
3. Error case: <bad input> -> <error contract>.

## Non-functional (optional)
- Performance / security / logging notes.

# Supported runtimes (summary)

Authoritative detail: https://docs.graftcode.com/reference/supported-runtimes-and-package-managers and https://docs.graftcode.com/reference/known-limitations

## Receivers (typical Graft generation paths)

| Runtime | Status in product docs |
|---------|-------------------------|
| .NET | Available |
| Node.js / TypeScript | Available |
| Java / JVM (incl. Kotlin) | Available |
| Python 3 | Available |
| PHP | Available |
| Ruby | Available |
| Perl | Gateway may host; **Graft generation from Perl Receiver unsupported** |
| Go | **Not** a supported Graftcode Receiver target in AI rules—do not scaffold Go services for grafting |

## Callers

Generated **Caller** packages depend on the Receiver→Caller **direction**. One direction working does not imply the reverse. Always generate and test the direction you ship.

## Package managers (install graft)

Copy the exact one-liner from Vision (`/npm`, `/nuget`, `/pypi`, Maven, Composer, RubyGems as printed). Registry GUIDs rotate without a stable Project Key.

## When user asks for an unsupported stack

1. Quote **known limitations**.
2. Offer alternatives: REST/GraphQL at a public boundary (external consumption only), or change Receiver/Caller runtime.
3. Do not claim "coming soon" without a doc link.
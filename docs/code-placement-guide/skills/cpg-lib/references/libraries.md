# When a utility needs a library

Read when the task creates a directory under `src/lib/`. A utility solves a technical step for its owner. A library offers a technical capability through a public contract. To find the boundary, describe the operation with the current screen removed.

## Follow one change at a time

`Filters` remembers the last selected tab. Skip the steps that do not apply.

1. **One popover.** Keep the key, valid values, fallback and read/write functions in `Filters/logic/utils/currentTab.ts`. A call to an existing platform API needs no wrapper.
2. **Two popovers with the same rule.** Move that utility to their closest common owner. A different key or set of tabs stays local.
3. **Storage can be unavailable or replaced.** The app needs one policy for a missing key, unavailable storage and failed writes. Give `src/lib/storage/` a contract for reading and writing by key. The popovers keep their tab choices.
4. **Selection is live across screens.** A Store or existing state owner holds the selected tab and persists it through the storage contract. The library keeps no second live copy.

## Look for an independent contract

| Evidence | Decision |
| --- | --- |
| A single map must handle device permissions, coordinate accuracy and cancellation | A location library can own these conditions from the first caller. |
| Parsing, comparing and formatting calendar days must agree on time zones | Give the operations a shared contract in `src/lib/dates/`. Pass the reference instant and time zone explicitly. |
| Three Tasks index normalized books by author ID | Keep the utility. A third caller changes neither the input nor the technical step. |
| A one-line pure function decides whether a discount applies | A Task. The business rule determines its owner. |
| Screens share a list with pending writes, or steps share a draft | A feature or flow owns the product state. A library serves its technical dependencies. |

Ask what would still have a useful name, inputs and failure contract if this feature were removed. File length, repeated imports and a possible future consumer are weak evidence.

## Distinguish an API adapter from a library

A catalog provider returns `description_html`. The provider adapter in `catalog/logic/api/` knows this field and keeps a private converter while only this payload needs it. When several unrelated sources need the same plain-text extraction, separate that capability. Two files make a complete library: `src/lib/htmlText/index.ts` exports `extractText`, and `extractText.ts` owns parsing and whitespace handling. A renamed provider field changes the adapter. A whitespace bug changes the parser.

Keep a generated API operation at the API boundary. A common `src/lib/http/` transport can handle headers, credentials, cancellation and status codes. Avoid a library that just forwards each generated call.

## When to add internal directories

| Current need | Smallest useful structure |
| --- | --- |
| Extract plain text from HTML | The flat library above |
| Several calendar operations share a day representation | `core/` when it helps callers tell public operations from shared internals. An already usable result needs no adapter. |
| A geocoder has a custom response format | The normalized contract in the core plus one provider adapter. A second provider is not required. |
| React callers share subscription and teardown behavior | A React adapter, with a separate React entry when plain callers must stay independent of React |

Create each directory with the first file that needs that boundary. Give each application one `src/lib/` and keep libraries out of `modules/`, `features/`, `flows/` and component directories. Unrelated helpers under `src/lib/utils/` or `src/utils/` hide their owners. Callers in the same application import the public entry, for example `~/lib/dates`. Extract a separate package only when another application needs the contract.

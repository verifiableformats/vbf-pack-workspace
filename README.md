# workspace

Tables, boards, calendars and metrics: the interface of the systems people work in, such as a content calendar, a
pipeline or a team's tasks, for the [Verifiable Build Format](https://verifiableformats.org/vbf/). It is an interface
pack: its views show the records of any entity, of a pack's kind or with its own fields, and know nothing of any area
([Packs](https://verifiableformats.org/vbf/specification/v0/packs)).

| Kind                 | What it is                                                                          |
| -------------------- | ----------------------------------------------------------------------------------- |
| `workspace:Table`    | Rows and `columns` of an entity's records, with `search`, `sort` and a `filter`.     |
| `workspace:Board`    | Cards in `lanes`, one per value of the `group` field; with `move`, a person drags a card to another lane and its record is saved. |
| `workspace:Calendar` | Records on the days of a `date` field, by `month`, `week` or `agenda`.              |
| `workspace:Metric`   | A `label` and a `value` worked out from an expression, such as a count of records.  |

Each view's `on_select` is an action that reads the chosen record as `item`, and a table's `filter` reads each record
as `item`. The views sit on screens and in containers of the [app](https://github.com/verifiableformats/vbf-pack-app)
pack, like any other part, and take a `style` in CSS as every part of that pack does.

Its rules keep a view true to its data: it shows an entity the file declares and, when the entity declares its own
fields, only fields it has; a board's lanes are values its field allows, each once; and a board whose cards move needs
the data block.

## Use it

A VBF file names the pack, at an exact version, in `uses`:

```json
{ "$schema": "vbf/0", "uses": ["app@0.1.0", "workspace@0.1.0"] }
```

It depends on `core@0.1.0` and `app@0.1.0`. The [verifier](https://github.com/verifiableformats/verifier) checks a file
with it:

```sh
verify check tasks.vbf.json --pack <core> --packs <folder with the packs>
```

## Problems

Each problem has a code that does not change and at least one example in [`examples/fail/`](examples/fail) that must
fail with it.

| Code | The problem |
| ---- | ----------- |
| `workspace.shape` | A view or a metric does not have the fields of its kind. |
| `workspace.source` | The view shows records of an entity the file does not declare. |
| `workspace.field` | The view names a field its entity does not declare. |
| `workspace.lane` | A lane is for a value the grouped field does not allow, so no card ever sits in it. |
| `workspace.lane-duplicate` | Two lanes are for the same value. |
| `workspace.move` | The board's cards move between lanes, and the file does not list the data block in needs. |

## Check the pack

With the verifier's `verify` command on the path, Node.js 20 or later, and a folder holding the packs it is checked
with (`core` and `app`):

```sh
PACKS=../packs node tools/check.mjs
```

It runs every example in [`examples/cases.json`](examples/cases.json) and confirms that every rule has a problem above
and an example that fails with it. CI does the same with the versions pinned in
[`.github/workflows/check.yml`](.github/workflows/check.yml).

## License

[Apache 2.0](LICENSE).

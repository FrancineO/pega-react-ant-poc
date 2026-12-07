# Overriding all Pega Constellation fields with Ant Design

How to port **every field component** of `@pega/react-sdk-components` (`~26.1.10`) into the shared package [`packages/pega-react-sdk-overrides`](../packages/pega-react-sdk-overrides). See [Shared Component Library Strategy](./Shared%20Component%20Library%20Strategy.md) for why the package exists.

`TextInput` (and `FieldValueList`, which every field uses for display modes) is already migrated and is the reference implementation: [TextInput.tsx](../packages/pega-react-sdk-overrides/src/override-sdk/field/TextInput/TextInput.tsx).

## 1. Inventory and strategy per field

The SDK has 28 folders under `lib/components/field`. All are registered under the same key as the folder name in the SDK component map, so an override only needs the same key in our map. Not every field needs an override:

- **Override** – the field renders MUI and must be re-rendered with Ant Design.
- **Delegating** – the field only forwards to other components through `getComponentFromMap(...)`. It picks up our overrides automatically; **do not override**.
- **Decide** – needs a product/technical decision first.

| Field (map key) | Upstream `type \| subtype` | Renders today with | Ant Design target | Strategy |
| --- | --- | --- | --- | --- |
| `TextInput` | Field \| Text | MUI `TextField` | `Input` | **Done** |
| `TextArea` | Field \| Text-Paragraph | MUI `TextField` multiline | `Input.TextArea` | Override |
| `Email` | Field \| Text-Email | MUI `TextField` + `MailOutline` | `Input` + `MailOutlined` prefix (`@ant-design/icons`) | Override |
| `URL` | Field \| Text-URL | MUI `TextField` | `Input` | Override |
| `Phone` | Field \| DATA_CAPTURE | `mui-tel-input` | No native antd tel input | **Decide** (see 6) |
| `Integer` | Field \| Integer | MUI `TextField` (number) | `InputNumber` (`precision={0}`) | Override |
| `Decimal` | Field \| Decimal | MUI `TextField` + `react-number-format` | `InputNumber` | Override |
| `Currency` | Field \| Decimal-Currency | MUI `TextField` + `react-number-format` + `currency-utils` | `InputNumber` with `formatter`/`parser` | Override |
| `Percentage` | Field \| Decimal-Percentage | MUI `TextField` + `react-number-format` | `InputNumber` with `%` formatter | Override |
| `Date` | Field \| Date | `@mui/x-date-pickers` `DatePicker` (dayjs) | `DatePicker` (dayjs) | Override |
| `DateTime` | Field \| DateTime | `DateTimePicker` | `DatePicker showTime` | Override |
| `Time` | Field \| TimeOfDay | `TimePicker` | `TimePicker` | Override |
| `Checkbox` | Field \| Boolean | MUI `Checkbox`/`FormControlLabel`; `SelectableCard` via map | `Checkbox` / `Checkbox.Group` | Override |
| `RadioButtons` | Field \| Picklist | MUI `RadioGroup`; `SelectableCard` via map | `Radio.Group` | Override |
| `Dropdown` | Field \| Picklist | MUI `Select`/`MenuItem` | `Select` | Override |
| `AutoComplete` | Field \| Picklist | MUI `Autocomplete` | `AutoComplete` or `Select showSearch` | Override |
| `Multiselect` | none (internal, no `config-ext.json`) | MUI `Autocomplete` | `Select mode="multiple"` | Override |
| `SelectableCard` | none (internal) | MUI `Card` + `Radio`/`Checkbox` | `Card` + `Radio`/`Checkbox` | Override |
| `TextContent` | Field \| DATA_CAPTURE | MUI `Typography` | `Typography` | Override |
| `SemanticLink` | Field \| ACTION | MUI `Link` | `Typography.Link` | Override |
| `CancelAlert` | none (internal) | MUI `Snackbar`/`Button` | `Alert` / `message` / `notification` | Override |
| `Group` | `Group` | MUI `Grid2`; `FieldGroup` via map | `Row`/`Col` or `Collapse` | Override (small) |
| `Location` | Field \| Text-Location | MUI + `@react-google-maps/api` | `Input` + `Button`, keep Google Maps | **Decide** (see 6) |
| `RichText` | Field \| Text-Paragraph | forwards to `RichTextEditor` via map | – (override `RichTextEditor` instead) | Delegating |
| `UserReference` | Field \| DATA_CAPTURE | forwards to `AutoComplete`/`Dropdown` via map | – | Delegating |
| `ScalarList` | Field \| None | forwards to `FieldValueList` via map | – | Delegating |
| `ObjectReference` | none (internal) | layout (`Grid2`) + `SearchForm`, `SingleReferenceReadOnly`, `MultiReferenceReadOnly` via map | – (override the template pieces it calls) | Delegating |
| `EmbeddedDataMulti` | Field \| EMBEDDEDDATA | no UI; builds metadata for other components | – | Delegating |

Fields that fall back to other fields (so those must be done first): every field's `DISPLAY_ONLY` / `STACKED_LARGE_VAL` mode uses `FieldValueList`, and `Date`, `DateTime`, `Time`, `Email`, `URL`, `Integer`, `AutoComplete`, `Location` render `TextInput` when `readOnly`.

## 2. Rollout order

| Wave | Fields | Why this order |
| --- | --- | --- |
| 0 – done | `TextInput`, `FieldValueList` | Everything else depends on them |
| 1 – text-like | `TextArea`, `Email`, `URL`, `Integer`, `TextContent`, `SemanticLink` | Same shape as `TextInput`; fastest wins |
| 2 – numeric | `Decimal`, `Currency`, `Percentage` | Share `currency-utils` and `InputNumber` formatting; do together |
| 3 – choice | `Dropdown`, `RadioButtons`, `Checkbox`, `SelectableCard`, `AutoComplete`, `Multiselect` | Option resolution (`Utils.getOptionList`, data pages) is shared |
| 4 – date/time | `Date`, `DateTime`, `Time` | Share date-format helpers and the dayjs conversion |
| 5 – special | `Group`, `CancelAlert`, `Phone`, `Location` | Need decisions or extra dependencies |

Release one package minor per wave (`26.1.0` → `26.2.0` …, or the rule decided in the strategy doc) and add a CHANGELOG entry.

## 3. Per-field recipe

Repeat for each field marked **Override**. `{Name}` is the exact map key from the table.

1. **Read the SDK source** in `node_modules/@pega/react-sdk-components/lib/components/field/{Name}/{Name}.js` (typed props in `{Name}.d.ts`; TS source: `github.com/pegasystems/react-sdk-components/tree/master/packages/react-sdk-components/src/components/field/{Name}`). Note the props, state, `useEffect`s, `handleEvent` calls, display-mode branches and every helper it imports (`field-utils`, `formatters`, `date-format-utils`, `utils`, `data_page`, `instructions-utils`, `currency-utils`, …). Read each helper's implementation before mocking it; never invent a return shape.
2. **Create the folder** `packages/pega-react-sdk-overrides/src/override-sdk/field/{Name}/` with:
   ```text
   {Name}.tsx          # port of the SDK logic, Ant Design rendering
   index.tsx           # export { default } from './{Name}';
   config-ext.json     # componentKey, name, label, description, type, subtype, properties: []
   demo.stories.tsx    # Storybook (editable modes only)
   index.test.tsx      # Jest
   ```
3. **Port the logic 1:1, replace only the JSX.** Keep prop names, state initialisation, `useEffect` sync, `useStatus`, `handleEvent` wiring and display-mode branches exactly as in the SDK. Import SDK internals from `@pega/react-sdk-components/lib/...` (never copy them). Drop MUI-only pieces (`sx`, `getFieldSx`, `makeStyles`), keep everything that feeds Pega.
4. **Check the Ant Design API** for the target control (<https://ant.design/components/overview>) against the installed `antd` version. Use `Form.Item` for label / required / `help` / `validateStatus` / `extra` (hint), without adding a second form store.
5. **`config-ext.json`**: copy `subtype` from the table (upstream value) – do not guess. Internal components with no upstream config (`Multiselect`, `SelectableCard`, `CancelAlert`) get a minimal file mirroring `TextInput`'s, with `type: "Field"` and an empty `subtype`.
6. **Export** it from `src/override-sdk/field/index.ts`:
   ```ts
   export { default as {Name} } from './{Name}';
   ```
7. **Register** it in `src/component-map.ts`:
   ```ts
   {Name}: loadable(() => import('./override-sdk/field/{Name}')),
   ```
8. **Verify** (see 5), add the CHANGELOG line, bump the version when the wave is complete.

> The repo-local skills in `react-sdk-dt-poc/.github/skills` (`override-field`, `override-component`, `a11y`) and `copilot-instructions.md` describe this same workflow for Copilot. Copy them into this repo (adjusting the target path to `packages/pega-react-sdk-overrides/src/override-sdk/...`) to generate each field from a one-line prompt such as *"Override the Pega Dropdown field with Ant Design Select"*.

## 4. Rules that apply to every field

- **Data flow stays Pega's.** `value`, `status`, `validatemessage`, `helperText`, `required`, `disabled`, `readOnly`, `hideLabel`, `testId`, `displayMode` keep their SDK meaning; the control is controlled by local state synced from `value` exactly as the SDK does.
- **Events:** call `handleEvent(actions, 'changeNblur', propName, value)` with the same value shape and at the same moment as the SDK (every field in 26.1.10 uses `'changeNblur'`; e.g. `Checkbox` posts the boolean, `Date` posts the `YYYY-MM-DD` string).
- **Display modes first:** `DISPLAY_ONLY` and `STACKED_LARGE_VAL` return `getComponentFromMap('FieldValueList')` with the SDK-formatted value (dates, currency, percentages are formatted with the same SDK `format` helper). `readOnly` fields that the SDK renders through `TextInput` must still do so via `getComponentFromMap('TextInput')`.
- **Delegate through the map** whenever the SDK does (e.g. `Checkbox`/`RadioButtons` → `SelectableCard`, `Group` → `FieldGroup`); never import a sibling override directly, otherwise app-level overrides stop winning.
- **Accessibility (WCAG 2.2 AA):** label ↔ control association, error and hint linked with `aria-describedby`/`Form.Item`, `role="alert"`/`aria-live` for validation messages, visible focus, 44×44 px hit areas, no `onClick` on non-interactive elements.
- **No design-system leakage:** no MUI imports and no `@pega/cosmos-react-*` in override components.
- **Dates:** `antd` pickers and the SDK both use dayjs; keep the SDK's output formats (`YYYY-MM-DD` for `Date`, ISO for `DateTime`, the `Time` format the SDK posts) so the server payload is unchanged.
- **Peer dependencies only:** anything new a field needs (e.g. a phone library) is added as a peer/dependency of the package, never of the host only.

## 5. Verification per field

- **Jest** (`npm run test:lib`): mock `@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map`, `.../helpers/event-utils` and any helper used. Minimum cases: label/value rendered, helper text, error state + message when `status === 'error'`, `disabled`, `readOnly`, `hideLabel`, `placeholder`, `handleEvent` on change/blur, sync on updated `value`, `DISPLAY_ONLY` and `STACKED_LARGE_VAL`.
- **Storybook** (`npm run storybookSDK`): stories use `mockGetPConnect`. **Never create stories for code paths that call `getComponentFromMap`** (display modes, `readOnly`, delegating branches): `SdkComponentMap` only exists at runtime and the story would crash. Those paths are covered in Jest only. Story title: `override/field/{Name}`, tag `autodocs`.
- **Build & bundle:** `npm run build:lib`, then `npx webpack --mode=development` (host consumes the package through the map).
- **Runtime check** (`npm run start-dev` against the MediaCo app): open a case with the field in edit mode, read-only, display-only and with a validation error; confirm the value posts unchanged.
- **Accessibility:** Storybook a11y panel clean and a keyboard-only pass.

## 6. Open decisions before wave 5

| Field | Decision needed |
| --- | --- |
| `Phone` | Ant Design has no international phone input. Either build `Space.Compact` (country `Select` + `Input`) or adopt an antd-compatible third-party package. Whatever is chosen becomes a package dependency and must keep the SDK's value format. |
| `Location` | Keep `@react-google-maps/api` (peer dependency) and restyle the surrounding controls with Ant Design, or leave `Location` on the default SDK component. |
| `Group` | `Row`/`Col` grid vs. `Collapse`/`Card`; must keep the SDK's collapsible-state hook behaviour. |
| `CancelAlert` | Map the SDK's snackbar to antd `message`/`notification` (imperative) or `Alert` (inline). |

## 7. Tracking progress

Keep this table up to date in the PR that adds each field.

| Wave | Field | Status |
| --- | --- | --- |
| 0 | `TextInput`, `FieldValueList` | Done |
| 1 | `TextArea`, `Email`, `URL`, `Integer`, `TextContent`, `SemanticLink` | To do |
| 2 | `Decimal`, `Currency`, `Percentage` | To do |
| 3 | `Dropdown`, `Checkbox`, `SelectableCard`, `AutoComplete`, `Multiselect` | To do |
| 4 | `Date`, `DateTime`, `Time` | To do |
| 5 | `Group`, `CancelAlert`, `Phone`, `Location` | To do (decisions) |
| 3 | `RadioButtons` | Done |
| – | `RichText`, `UserReference`, `ScalarList`, `ObjectReference`, `EmbeddedDataMulti` | No override (delegating) |

Quick coverage check – fields in the SDK that are not yet in our map:

```bash
for f in $(ls node_modules/@pega/react-sdk-components/lib/components/field | grep -v -E 'helpers|designSystemExtension|infra|template|widget|field'); do
  grep -q "^  $f:" packages/pega-react-sdk-overrides/src/component-map.ts || echo "not overridden: $f"
done
```

## 8. Definition of done (all fields)

- Every **Override** field in section 1 is in `component-map.ts`, exported, tested and has a story where possible.
- Host app runs the MediaCo portal and embedded samples with all shared overrides and no MUI-styled field on screen except the delegating/undecided ones.
- Package README compatibility table and CHANGELOG are updated, and the new version is published.

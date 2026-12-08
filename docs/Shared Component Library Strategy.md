# Shared React SDK Override Library – Packaging Strategy

## 1. Goal

One shareable place for reusable Pega Constellation React SDK component overrides, distributed through a **versioned npm package**. The initial set uses Ant Design, while the package name and structure are not tied to that design system.

## 2. Decision

| Option | Verdict |
| --- | --- |
| Copy/paste overrides per project | Drift, no upgrade path. Rejected. |
| Git submodule / git dependency | No semver or release notes, awkward CI. Fallback only. |
| **Public npm package (chosen)** | Semver, changelog, pinned upgrades, works with any webpack consumer. |
| DX Component Builder `publish`/`publishAll` | Publishes components into a Pega ruleset; not a substitute for an npm package. |

The package is developed as an **npm workspace inside this repo** (`packages/pega-react-ant-sdk`) so it is built, tested and consumed by the host app in one checkout. It is self-contained (own `package.json`, `tsconfig.json`, README, CHANGELOG), so it can be moved to its own repository later with its history:

```bash
git subtree split --prefix=packages/pega-react-ant-sdk -b shared-library
```

## 3. What is implemented here

```text
react-dt-poc/                         # host / demo app + workspace root
├─ packages/pega-react-ant-sdk/ # the shared package
│  ├─ src/
│  │  ├─ override-sdk/{field,designSystemExtension}/   # TextInput, FieldValueList (+ stories, tests)
│  │  ├─ component-map.ts             # direct React components for getSdkComponentMap's local map
│  │  └─ index.ts
│  ├─ scripts/copy-assets.js          # tsc does not emit CSS
│  ├─ scripts/watch-library.js        # watch and rebuild TS/TSX; copy CSS changes
│  ├─ tsconfig.json                   # ESM + .d.ts into lib/
│  └─ package.json                    # exports, peerDependencies, files
├─ sdk-local-component-map.js         # host spreads the shared map
└─ webpack.config.js                  # CSS include + ts-loader exclude for the package
```

Root scripts: `build:lib`, `test:lib`, `pack:lib`. `start-dev` and `start-dev-https` build the library once, then watch its TypeScript, TSX, and CSS sources while webpack serves the app; source edits do not require another build command. `build:dev` and `build:prod` build the library first. CI: `.github/workflows/shared-library.yml` (lint, unit tests, pack, host webpack build as consumer smoke test).

### Package contract

| Export | Purpose |
| --- | --- |
| `pega-react-ant-sdk` | The shared override components |
| `pega-react-ant-sdk/component-map` | Direct React components to spread into `sdk-local-component-map.js` |

Output is ESM in `lib/` (extensionless relative imports, so it is meant for bundlers such as webpack, not direct Node `import`). CSS ships beside the component and is imported by it (`sideEffects` is set for `*.css`).

### Consumer integration

```js
import sharedComponentMap from 'pega-react-ant-sdk/component-map';

const localSdkComponentMap = {
  ...sharedComponentMap
  // app-specific entries after the spread win
};
```

For the current Ant Design overrides, installing the package also installs `antd`. Consumers do not install or import Ant Design; they only let the webpack CSS rule include the package's `lib` (for its one stylesheet) and keep `ts-loader` off the compiled `lib`. Unmapped components fall back to the default Pega SDK implementation.

For the repository summary and downstream setup, see [Repository Overview and Usage](./Repository%20Overview%20and%20Usage.md).

The exported map values must be React components. `getSdkComponentMap(localSdkComponentMap)` passes local entries directly to `connect`; DX Component Builder `{ modules, scripts }` descriptors are not valid values in this consumer map. PConnect resolves overrides from the initialized local component map.

### Dependencies

| Dependency | Type | Reason |
| --- | --- | --- |
| `react`, `react-dom` | peer | Single React instance in the host |
| `antd` | dependency | Installed automatically with the overrides |
| `@pega/react-sdk-components` (`~26.1.10`) | peer | Overrides import `lib/...` internals that change between SDK releases |
| `@loadable/component` | dependency | Needed by the exported map |
| Storybook, jest, eslint, types | root devDependencies | Tooling shared by the workspace |

## 4. Versioning

- Semver; the package major.minor follows the supported SDK line (package `26.1.x` ↔ SDK `~26.1.10`). Keep the compatibility matrix in the package README.
- Record the upstream `@pega/react-sdk-components` version each override was ported from.
- `npm run publish` prompts for patch, minor, or major before testing and publishing.

## 5. Roadmap

1. **Decide**: supported SDK/Infinity versions and owner of releases.
2. **Publish**: run `npm run publish` from the repo root, choose the semver increment, and publish the complete package publicly to npm. Then verify `npm i` in an empty project (peer warnings, types, CSS).
3. **Second consumer**: install the pinned version in another project, follow the README only, fix friction in the library.
4. **Migrate the rest** incrementally (field → designSystemExtension → template → widget → infra); the field plan (all 28 SDK fields, waves, decisions) is in [Overriding All Constellation Fields](./Overriding%20All%20Constellation%20Fields.md). The other overrides prototyped in `react-sdk-dt-poc` (AlertBanner, Banner, FieldGroup, widgets, …) still need porting and registering in `component-map.ts`.
5. **Extract** to a dedicated repo (`git subtree split`) if consumers live outside this repo; the host app then installs from the registry instead of the workspace link.
6. **Upgrade routine** per Pega SDK release: run the build/tests against the new `@pega/react-sdk-components`, diff upstream components, release a new line.

## 6. Risks

| Risk | Mitigation |
| --- | --- |
| Overrides depend on SDK `lib/...` internals | Tilde peer range, test per SDK version, track upstream version |
| Duplicate React/antd instances | React peer dependency; keep Ant Design version compatible and let npm dedupe | 
| CSS not loaded in consumer | Documented webpack rule; `sideEffects` for CSS |
| Non-webpack consumers | Output is bundler-oriented ESM; validate other bundlers before supporting them |
| Consumer-specific needs diverge | Local entries after the spread; avoid forks |
| Accessibility regressions | Keep storybook a11y + jsx-a11y lint as release gates |

## 7. Open questions

- Which Pega SDK / Infinity versions at launch?
- Are all consumers webpack-based?
- Do Constellation (Cosmos) versions of custom components ship in this package or a separate one?

# Repository Overview and Usage

This repository contains the Pega React SDK application workspace and a shared package of Ant Design overrides for Pega Constellation components. The package lets SDK projects reuse the same overrides through the Pega local component map rather than copying component implementations between projects.

## What is included

The shared package source is under [`packages/pega-react-ant-sdk`](../packages/pega-react-ant-sdk). Its `component-map` export currently registers:

| Component | SDK category | Notes |
| --- | --- | --- |
| `TextInput` | Field | Shared text input override |
| `TextArea` | Field | Multiline input |
| `Email` | Field | Email input with mail icon |
| `URL` | Field | URL input |
| `Integer` | Field | Ant Design `InputNumber`, integer precision, string values sent to Pega |
| `TextContent` | Field | Paragraph and heading content |
| `RadioButtons` | Field | Single-choice field, including card presentation |
| `ActionButtons` | Infra | Action button presentation |
| `FieldValueList` | Design-system extension | Display-mode value rendering |

These are the overrides currently registered in `src/component-map.ts`; this is not a replacement for every component in the Pega SDK. Components not listed continue to use their SDK implementations.

The overrides retain the Pega component contracts: they receive PConnect props, use Pega's event and status helpers, and delegate through the SDK component map where appropriate. The shared map contains React components, not DX Component Builder `{ modules, scripts }` descriptors.

## Use in another SDK project

### Compatibility

| Package | Supported version |
| --- | --- |
| `@pega/react-sdk-components` | `~26.1.10` |
| `react`, `react-dom` | `^19.2.0` |
| `antd` | `^6.7.0` (installed as a runtime dependency) |
| `@ant-design/icons` | `^6.3.4` (installed as a runtime dependency) |

The package imports Pega SDK internals, so use a release that matches the consumer project's SDK line. Its ESM output is intended for a bundler such as webpack. The consuming project must provide compatible React, React DOM, and Pega SDK peer dependencies.

### Quick start

Any Pega React SDK project can consume `pega-react-ant-sdk` as a library; no component code is copied. In the consuming project:

1. Install the package (step 1).
2. Spread its component map into `sdk-local-component-map.js` (step 2).
3. Import the Ant Design reset CSS and allow webpack to load CSS from the package (step 3).
4. Build and open a view that uses a registered component (step 4).

To change a shared component, edit it in this repository, publish a new version (see [Releasing a new version](#releasing-a-new-version)), and bump the dependency in the consuming project. Components that only one project needs can be added in that project's local map after the spread; they take precedence over the shared ones.

### 1. Install the package

The package manifest is [`packages/pega-react-ant-sdk/package.json`](../packages/pega-react-ant-sdk/package.json). The package name is `pega-react-ant-sdk`; the first release is `26.1.0`.

```bash
npm install --save-exact pega-react-ant-sdk@26.1.0
```

Confirm the release is visible before sharing the command with others:

```bash
npm view pega-react-ant-sdk version
```

If the package is published to a private registry, configure the consuming project's `.npmrc` for that registry and scope first; the command above fails with `E404` or `E401` without access.

Before the package is published, or to test unpublished changes, build a local tarball from the package directory:

```bash
cd packages/pega-react-ant-sdk
npm pack
```

Install the generated `.tgz` file in the consuming project:

```bash
npm install /absolute/path/to/pega-react-ant-sdk-26.1.0.tgz
```

### 2. Register the shared map

In the consuming SDK project's `sdk-local-component-map.js`, spread the package map into the local map. Keep app-specific overrides after the spread so they take precedence:

```js
import sharedComponentMap from 'pega-react-ant-sdk/component-map';

const localSdkComponentMap = {
  ...sharedComponentMap,
  // App-specific components can be added here.
};

export default localSdkComponentMap;
```

The SDK resolves these local map entries as React components. Components not registered in this map continue using the default SDK implementation.

### 3. Include Ant Design styles

Import Ant Design's reset stylesheet once in the consuming app entry point:

```js
import 'antd/dist/reset.css';
```

The consuming webpack CSS rule must process styles in both Ant Design and the compiled override package. If the CSS rule excludes all of `node_modules`, add these paths to its `include` list or add a targeted rule:

```js
{
  test: /\.css$/,
  include: [
    path.resolve(__dirname, 'node_modules/antd/dist'),
    path.resolve(__dirname, 'node_modules/pega-react-ant-sdk/lib')
  ],
  use: ['style-loader', 'css-loader']
}
```

Keep the compiled package output out of `ts-loader`; the package provides compiled JavaScript and declarations. The standard SDK rules (`exclude: /node_modules/`) already do this for a registry install. If the package is linked rather than installed (`file:`, `npm link`, or a workspace), webpack resolves it to its real path outside `node_modules`, so exclude that path too and include it in the CSS rule above.

### Consumer changes checklist

| Area | Change needed? |
| --- | --- |
| `sdk-local-component-map.js` | Yes: spread the shared map (step 2) |
| App entry point | Yes: `import 'antd/dist/reset.css'` once |
| Webpack CSS rule | Yes, unless it already processes all CSS under `node_modules`: add `node_modules/antd/dist` and `node_modules/pega-react-ant-sdk/lib` |
| Webpack `ts-loader` rules | No for a registry install; exclude the real path for linked installs |
| CSS loaders | Only if missing: `style-loader` and `css-loader` |
| `antd` and `@ant-design/icons` | No: installed with the package. Run `npm ls antd` to confirm there is a single copy |
| `react`, `react-dom`, `@pega/react-sdk-components` | No new install, but their versions must match the compatibility table |
| Babel, TypeScript config, aliases | No |

Ant Design component styles are injected at runtime, so no additional Ant Design stylesheet or theme setup is needed beyond the reset. The only package stylesheet is the `FieldValueList` CSS inside `lib`, which is why the CSS rule must include that path.

If the consumer project does not already have CSS loaders, install them as dev dependencies:

```bash
npm install --save-dev style-loader css-loader
```

### 4. Verify the consumer integration

```bash
npm ls pega-react-ant-sdk @pega/react-sdk-components react react-dom
npm run build:prod
```

Open a view using one of the registered components. If the default Pega component appears, confirm that the SDK loads the edited `sdk-local-component-map.js` and that the component key matches the key in the shared map.

## Develop and verify overrides here

Run package commands from `packages/pega-react-ant-sdk`:

```bash
npm run typecheck
npm test
npm run build
```

The root Jest command runs the shared-package tests:

```bash
npm run test:lib -- --runInBand
```

The root Storybook command is:

```bash
npm run storybookSDK
```

The package build compiles TypeScript to `lib` and copies CSS assets; its `prepack` hook builds before packing.

For field-by-field porting status and Pega behavior requirements, see [Overriding All Constellation Fields](./Overriding%20All%20Constellation%20Fields.md).

## Adding an override

The override is selected by its exact key in `src/component-map.ts`. If a key is not registered, the SDK keeps rendering its default implementation.

### Workflow

1. **Identify the SDK component.** Find its map key and category, then inspect the implementation and metadata under `node_modules/@pega/react-sdk-components/lib/components/<category>/<Name>`. Record its props, PConnect calls, events, display modes, helper usage, localization, and any data-source behavior before changing the rendering.
2. **Implement in the shared package.** Add the component under `packages/pega-react-ant-sdk/src/override-sdk/<category>/<Name>/`. Follow nearby overrides; a typical component folder contains:

   ```text
   Name.tsx
   index.tsx
   config-ext.json
   demo.stories.tsx
   index.test.tsx
   ```

   Keep Pega's data and lifecycle behavior intact; replace the UI layer with Ant Design. Use `getComponentFromMap(...)` when the SDK delegates to another component so application-level overrides remain effective. Copy metadata values such as `subtype` from the SDK rather than guessing.
3. **Export and register it.** Export it from the category's `index.ts`, then add the exact SDK map key in `packages/pega-react-ant-sdk/src/component-map.ts`:

   ```ts
   NewControl: loadable(() => import('./override-sdk/field/NewControl')),
   ```

   Use the appropriate category path. The package's existing map is included by the repo's `sdk-local-component-map.js`; in another SDK project, follow the consumer setup earlier in this guide.
4. **Add verification.** Write focused Jest cases for value changes, validation, read-only/display modes, and any component-specific behavior. Add a Storybook story for the interactive/editable state. Update the package README inventory and changelog.
5. **Run checks and test in the host app.** From the repository root:

   ```bash
   npm run test:lib -- --runInBand
   npm run build:lib
   npm run storybookSDK
   npm run start-dev
   ```

   `storybookSDK` and `start-dev` are long-running commands; run them in separate terminals when you need both. Confirm the component appears in the host app and that Pega receives the same value shape and events as before the override. See [Overriding All Constellation Fields](./Overriding%20All%20Constellation%20Fields.md) for field-specific rules, examples, and progress.

6. **Prepare a release.** Update the changelog and select the semver bump appropriate for the change. Verify the package name, version, registry access, and installation in a clean consumer project before publishing.

## Releasing a new version

From the repository root:

```bash
npm run publish
```

The script asks for a patch, minor, or major bump, then builds and publishes `pega-react-ant-sdk`. You must be logged in to the target registry (`npm login`) and have publish permission. Update `packages/pega-react-ant-sdk/CHANGELOG.md` first.

After publishing, verify from a clean consumer project:

```bash
npm view pega-react-ant-sdk version
npm install --save-exact pega-react-ant-sdk@<version>
```

Then complete the consumer integration steps above and confirm a registered component renders with Ant Design.

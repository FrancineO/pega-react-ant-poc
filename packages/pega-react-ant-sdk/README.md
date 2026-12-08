# pega-react-ant-sdk

Reusable component overrides for the Pega Constellation React SDK. The initial set uses Ant Design; the package provides a shared, versioned place to maintain and consume overrides.

## Contents

| Override         | Pega component   | Folder                                                    |
| ---------------- | ---------------- | --------------------------------------------------------- |
| `TextInput`      | field            | [src/override-sdk/field](./src/override-sdk/field)         |
| `TextArea`       | field            | [src/override-sdk/field](./src/override-sdk/field)         |
| `Email`          | field            | [src/override-sdk/field](./src/override-sdk/field)         |
| `URL`            | field            | [src/override-sdk/field](./src/override-sdk/field)         |
| `Integer`        | field            | [src/override-sdk/field](./src/override-sdk/field)         |
| `TextContent`    | field            | [src/override-sdk/field](./src/override-sdk/field)         |
| `RadioButtons`   | field            | [src/override-sdk/field](./src/override-sdk/field)         |
| `ActionButtons` | infra            | [src/override-sdk/infra](./src/override-sdk/infra)         |
| `FieldValueList` | designSystemExtension | [src/override-sdk/designSystemExtension](./src/override-sdk/designSystemExtension) |

## Consuming the package

1. Install the package and its peers:

   ```bash
   npm install pega-react-ant-sdk
   ```

2. Spread the shared map into `sdk-local-component-map.js` (put app-specific entries **after** the spread so they win):

   ```js
   import sharedComponentMap from 'pega-react-ant-sdk/component-map';

   const localSdkComponentMap = {
     ...sharedComponentMap
     // app-specific overrides
   };

   export default localSdkComponentMap;
   ```

   The package exports React components directly because `getSdkComponentMap` treats local map values as components. PConnect resolves them from the initialized local component map. Do not wrap these values in DX Component Builder `{ modules, scripts }` descriptors.

3. Webpack: let the CSS rule process the package's stylesheet, and keep `ts-loader` away from the compiled output:

   ```js
   { test: /\.css$/, include: [/* ... */, path.resolve(__dirname, 'node_modules/pega-react-ant-sdk/lib')], use: ['style-loader', 'css-loader'] }
   ```

   Ant Design is installed with the package and its styles are injected at runtime, so you do not install it or import any Ant Design CSS yourself.

Components that are not in the map keep using the default Pega SDK implementation.

## Peer dependencies

`antd` is a runtime dependency, so installing this package installs Ant Design automatically. `react`, `react-dom` and `@pega/react-sdk-components` remain peers so the host supplies those shared instances. The overrides import `@pega/react-sdk-components/lib/...` internals, therefore the peer range is a tilde range tied to the SDK release line.

| Package version | `@pega/react-sdk-components` | `antd` |
| --------------- | ---------------------------- | ------ |
| `26.1.x`        | `~26.1.10`                   | `^6.7` |

## Development (inside this workspace)

Run from the repo root:

| Command             | What it does                                                         |
| ------------------- | -------------------------------------------------------------------- |
| `npm run build:lib` | Compile to `packages/pega-react-ant-sdk/lib` (ESM, `.d.ts`, CSS copied) |
| `npm run test:lib -- --runInBand` | Unit tests of the package |
| `npm run pack:lib` | Produce the publishable tarball in `__DO_NOT_COMMIT/` |
| `npm run publish` | Select patch/minor/major with arrow keys, run tests, bump the version, and publish to npm |
| `npm run storybookSDK` | Storybook including the package stories                           |

The package's `prepack` script builds it during publishing. The publish command increments the selected version without creating a Git tag or commit. If publishing fails after the increment, the local version remains bumped.

## Adding an override

1. Port the SDK field behavior without changing its value, option, localization, or event contracts.
2. Add `src/override-sdk/<type>/<Name>/` with the component, `index.tsx`, `config-ext.json`, Storybook story, and focused Jest tests.
3. Export it from the type's `index.ts` and register it in [src/component-map.ts](./src/component-map.ts).
4. Verify the Storybook states, package tests/build, and an SDK case in the host app; then add a [CHANGELOG](./CHANGELOG.md) entry and bump the version for release.

Run `npm run storybookSDK` from the repository root to inspect the field stories locally. The host app consumes the same built package through `sdk-local-component-map.js`, so a matching case can verify Pega integration before publishing. See [Repository Overview and Usage](../../docs/Repository%20Overview%20and%20Usage.md) for the full component inventory and consumer workflow.

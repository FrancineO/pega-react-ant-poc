# @your-org/pega-gds-react-sdk

Shared Ant Design overrides for the Pega Constellation React SDK components. One place to maintain the overrides, one versioned package to consume them from any React SDK project.

> `@your-org` is a placeholder scope. Rename it in `package.json` (and in the consumer imports) once the registry is decided.

## Contents

| Override         | Pega component   | Folder                                                    |
| ---------------- | ---------------- | --------------------------------------------------------- |
| `TextInput`      | field            | [src/override-sdk/field](./src/override-sdk/field)         |
| `RadioButtons`   | field            | [src/override-sdk/field](./src/override-sdk/field)         |
| `FieldValueList` | designSystemExtension | [src/override-sdk/designSystemExtension](./src/override-sdk/designSystemExtension) |

## Consuming the package

1. Install the package and its peers:

   ```bash
   npm install @your-org/pega-gds-react-sdk antd
   ```

2. Spread the shared map into `sdk-local-component-map.js` (put app-specific entries **after** the spread so they win):

   ```js
   import sharedComponentMap from '@your-org/pega-gds-react-sdk/component-map';

   const localSdkComponentMap = {
     ...sharedComponentMap
     // app-specific overrides
   };

   export default localSdkComponentMap;
   ```

   The package exports React components directly because `getSdkComponentMap` treats local map values as components. Importing the map also registers its overrides in the SDK `LazyMap`, which PConnect checks before the local fallback. Do not wrap these values in DX Component Builder `{ modules, scripts }` descriptors.

3. Load the Ant Design reset once in the app entry: `import 'antd/dist/reset.css';`

4. Webpack: let the CSS rule process the package and `antd` stylesheets, and keep `ts-loader` away from the compiled output:

   ```js
   { test: /\.css$/, include: [/* ... */, path.resolve(__dirname, 'node_modules/antd/dist'), path.resolve(__dirname, 'node_modules/@your-org/pega-gds-react-sdk/lib')], use: ['style-loader', 'css-loader'] }
   ```

Components that are not in the map keep using the default Pega SDK implementation.

## Peer dependencies

`react`, `react-dom`, `antd` and `@pega/react-sdk-components` are peers so the host owns a single instance of each. The overrides import `@pega/react-sdk-components/lib/...` internals, therefore the peer range is a tilde range tied to the SDK release line.

| Package version | `@pega/react-sdk-components` | `antd` |
| --------------- | ---------------------------- | ------ |
| `26.1.x`        | `~26.1.10`                   | `^6.7` |

## Development (inside this workspace)

Run from the repo root:

| Command             | What it does                                                         |
| ------------------- | -------------------------------------------------------------------- |
| `npm run build:lib` | Compile to `packages/pega-gds-react-sdk/lib` (ESM, `.d.ts`, CSS copied) |
| `npm run test:lib`  | Unit tests of the package                                            |
| `npm run pack:lib`  | Produce the publishable tarball in `__DO_NOT_COMMIT/`                |
| `npm run storybookSDK` | Storybook including the package stories                           |

## Adding an override

1. Port the SDK field behavior without changing its value, option, localization, or event contracts.
2. Add `src/override-sdk/<type>/<Name>/` with the component, `index.tsx`, `config-ext.json`, Storybook story, and focused Jest tests.
3. Export it from the type's `index.ts` and register it in [src/component-map.ts](./src/component-map.ts).
4. Verify the Storybook states, package tests/build, and an SDK case in the host app; then add a [CHANGELOG](./CHANGELOG.md) entry and bump the version for release.

Run `npm run storybookSDK` to inspect the editable field stories locally. The host app consumes the same built package through `sdk-local-component-map.js`, so a matching case can verify Pega integration before publishing.

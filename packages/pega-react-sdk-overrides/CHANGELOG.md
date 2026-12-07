# Changelog

## Unreleased

- Add the Ant Design `RadioButtons` field override, including Storybook stories and Jest coverage.
- Render card-variant radio options with Ant Design instead of Pega's default card component.
- Add the Ant Design `ActionButtons` infrastructure override.
- Resolve shared overrides through the SDK local component map, without populating the SDK lazy map.

## 26.1.0

- Initial package with `TextInput` (field) and `FieldValueList` (designSystemExtension) overrides.
- Exposes `./component-map` for spreading into a consumer's `sdk-local-component-map.js`.

jest.mock('@pega/react-sdk-components/lib/components_map', () => ({
  LazyMap: {}
}));

import componentMap from './component-map';
import { connect } from 'react-redux';
import { LazyMap } from '@pega/react-sdk-components/lib/components_map';

describe('shared component map', () => {
  it('registers loadable overrides ahead of the SDK component fallback', () => {
    Object.values(componentMap).forEach(component => {
      expect(() => connect()(component)).not.toThrow();
      expect(component).not.toHaveProperty('modules');
    });

    expect(LazyMap).toHaveProperty('TextInput', componentMap.TextInput);
    expect(LazyMap).toHaveProperty('RadioButtons', componentMap.RadioButtons);
    expect(LazyMap).toHaveProperty('FieldValueList', componentMap.FieldValueList);
  });
});

jest.mock('@pega/react-sdk-components/lib/components_map', () => ({
  LazyMap: {}
}));

import componentMap from './component-map';
import { connect } from 'react-redux';
import { LazyMap } from '@pega/react-sdk-components/lib/components_map';

describe('shared component map', () => {
  it('exports connectable React components without modifying the SDK lazy map', () => {
    Object.values(componentMap).forEach(component => {
      expect(() => connect()(component)).not.toThrow();
      expect(component).not.toHaveProperty('modules');
    });

    expect(LazyMap).toEqual({});
  });
});

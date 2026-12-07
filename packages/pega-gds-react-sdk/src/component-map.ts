import loadable from '@loadable/component';
import { LazyMap } from '@pega/react-sdk-components/lib/components_map';

/**
 * `getSdkComponentMap` consumes direct React components in its local map.
 * PConnect checks LazyMap before the local map, so register these components
 * there as well to ensure SDK fields resolve to the overrides first.
 */
const componentMap = {
  TextInput: loadable(() => import('./override-sdk/field/TextInput')),
  RadioButtons: loadable(() => import('./override-sdk/field/RadioButtons')),
  FieldValueList: loadable(() => import('./override-sdk/designSystemExtension/FieldValueList'))
};

Object.assign(LazyMap, componentMap);

export default componentMap;

import loadable from '@loadable/component';

const componentMap = {
  TextInput: loadable(() => import('./override-sdk/field/TextInput')),
  RadioButtons: loadable(() => import('./override-sdk/field/RadioButtons')),
  ActionButtons: loadable(() => import('./override-sdk/infra/ActionButtons')),
  FieldValueList: loadable(() => import('./override-sdk/designSystemExtension/FieldValueList'))
};

export default componentMap;

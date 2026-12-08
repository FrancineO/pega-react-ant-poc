import loadable from '@loadable/component';

const componentMap = {
  TextInput: loadable(() => import('./override-sdk/field/TextInput')),
  RadioButtons: loadable(() => import('./override-sdk/field/RadioButtons')),
  TextArea: loadable(() => import('./override-sdk/field/TextArea')),
  Email: loadable(() => import('./override-sdk/field/Email')),
  URL: loadable(() => import('./override-sdk/field/URL')),
  Integer: loadable(() => import('./override-sdk/field/Integer')),
  TextContent: loadable(() => import('./override-sdk/field/TextContent')),
  ActionButtons: loadable(() => import('./override-sdk/infra/ActionButtons')),
  FieldValueList: loadable(() => import('./override-sdk/designSystemExtension/FieldValueList'))
};

export default componentMap;

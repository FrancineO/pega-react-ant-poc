// Statically load all "local" components that aren't yet in the npm package

import sharedComponentMap from '@dt/pega-react-sdk-overrides/component-map';

// import sdkMediaCoComponentMap from './src/samples/mediaco/sdk-mediaco-component-map';

/* import end - DO NOT REMOVE */

// localSdkComponentMap is the JSON object where we'll store the components that are
// found locally. If not found here, we'll look in the Pega-provided component map

const localSdkComponentMap = {
  // Shared Ant Design overrides; entries defined after the spread win over the shared ones
  ...sharedComponentMap
  // ...sdkMediaCoComponentMap
  /* map end - DO NOT REMOVE */
};

export default localSdkComponentMap;

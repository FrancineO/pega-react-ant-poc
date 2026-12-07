import { useEffect, useState } from 'react';
import { Form, Radio } from 'antd';
import type { RadioChangeEvent } from 'antd';

import Utils from '@pega/react-sdk-components/lib/components/helpers/utils';
import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import { getComponentFromMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import type { PConnFieldProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import useStatus from '@pega/react-sdk-components/lib/hooks/useStatus';

interface RadioFieldMetadata {
  classID?: string;
  datasource?: {
    propertyForDisplayText?: string;
    tableType?: string;
    name?: string;
  };
}

export interface RadioButtonsProps extends PConnFieldProps {
  inline?: boolean;
  fieldMetadata?: RadioFieldMetadata | RadioFieldMetadata[];
  variant?: string;
  hideFieldLabels?: boolean;
  additionalProps?: unknown;
  imagePosition?: string;
  imageSize?: string;
  showImageDescription?: boolean;
  datasource?: unknown;
  showFieldMessage?: boolean;
  messageConfig?: {
    content?: string;
    visibility?: boolean;
  };
}

export default function RadioButtons(props: RadioButtonsProps) {
  const {
    getPConnect,
    label,
    value = '',
    disabled,
    readOnly,
    validatemessage,
    helperText,
    required,
    inline,
    displayMode,
    hideLabel,
    fieldMetadata,
    variant,
    hideFieldLabels,
    additionalProps,
    datasource,
    imagePosition,
    imageSize,
    showImageDescription,
    showFieldMessage,
    messageConfig = {}
  } = props;

  const pConn = getPConnect();
  const configProps = pConn.getConfigProps();
  const actions = pConn.getActionsApi();
  const stateProps = pConn.getStateProps() as {
    value: string;
    image?: string;
    imageDescription?: string;
    primaryField?: string;
  };
  const propName = stateProps.value;
  const className = pConn.getCaseInfo().getClassName();
  const eligibleForFieldWarning = showFieldMessage && messageConfig.visibility && !readOnly;
  const helperTextToDisplay = validatemessage || (eligibleForFieldWarning ? messageConfig.content : helperText);
  const status = useStatus({
    showFieldMessage,
    messageVisibility: messageConfig.visibility,
    validatemessage,
    readOnly
  });

  const rawMetadata = pConn.getRawMetadata() as { config?: { value?: string } } | undefined;
  let configProperty = rawMetadata?.config?.value || '';
  configProperty = configProperty.startsWith('@P') ? configProperty.substring(3) : configProperty;
  configProperty = configProperty.startsWith('.') ? configProperty.substring(1) : configProperty;

  const metadata = Array.isArray(fieldMetadata) ? fieldMetadata.find(field => field?.classID === className) : fieldMetadata;
  let displayName = metadata?.datasource?.propertyForDisplayText;
  displayName = displayName?.slice(displayName.lastIndexOf('.') + 1);
  const localeContext = metadata?.datasource?.tableType === 'DataPage' ? 'datapage' : 'associated';
  const localeClass = localeContext === 'datapage' ? '@baseclass' : className;
  const localeName = (localeContext === 'datapage' ? metadata?.datasource?.name : configProperty) ?? '';
  const localePath = localeContext === 'datapage' ? displayName : localeName;
  const options = Utils.getOptionList(configProps, pConn.getDataObject(''));

  const [selectedValue, setSelectedValue] = useState(value);

  useEffect(() => {
    setSelectedValue(value);
  }, [value]);

  if (displayMode === 'DISPLAY_ONLY' || displayMode === 'STACKED_LARGE_VAL') {
    const FieldValueList = getComponentFromMap('FieldValueList');
    const localizedValue = pConn.getLocalizedValue(value, localePath, pConn.getLocaleRuleNameFromKeys(localeClass, localeContext, localeName));

    return (
      <FieldValueList name={hideLabel ? '' : label} value={localizedValue} variant={displayMode === 'STACKED_LARGE_VAL' ? 'stacked' : undefined} />
    );
  }

  function handleChange(event: RadioChangeEvent) {
    setSelectedValue(event.target.value);
    handleEvent(actions, 'changeNblur', propName, event.target.value);
  }

  function handleBlur(event: React.FocusEvent<HTMLElement>) {
    if (event.target instanceof HTMLInputElement) {
      pConn.getValidationApi().validate(event.target.value, '');
    }
  }

  if (variant === 'card') {
    const SelectableCard = getComponentFromMap('SelectableCard');

    return (
      <div>
        <h4 style={{ marginTop: 0, marginBottom: 0 }}>{label}</h4>
        <div id='selectable-card' style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '1rem' }}>
          <SelectableCard
            hideFieldLabels={hideFieldLabels}
            additionalProps={additionalProps}
            getPConnect={getPConnect}
            dataSource={datasource}
            image={{
              imagePosition,
              imageSize,
              showImageDescription,
              imageField: stateProps.image?.split('.').pop(),
              imageDescription: stateProps.imageDescription?.split('.').pop()
            }}
            onChange={handleChange}
            recordKey={stateProps.value?.split('.').pop()}
            cardLabel={stateProps.primaryField?.split('.').pop()}
            radioBtnValue={value}
            type='radio'
            setIsRadioCardSelected={displayMode !== 'DISPLAY_ONLY' ? setSelectedValue : undefined}
          />
        </div>
      </div>
    );
  }

  const inputId = props.testId || propName || 'radio-buttons';
  const labelId = `${inputId}-label`;
  const helpId = helperTextToDisplay ? `${inputId}-help` : undefined;
  const validateStatus = status === 'error' || status === 'warning' ? status : undefined;
  const help = helperTextToDisplay ? (
    <span id={helpId} role={status === 'error' ? 'alert' : status === 'warning' ? 'status' : undefined}>
      {helperTextToDisplay}
    </span>
  ) : undefined;

  return (
    <Form.Item
      label={hideLabel ? undefined : <span id={labelId}>{label}</span>}
      htmlFor={hideLabel ? undefined : inputId}
      required={required}
      validateStatus={validateStatus}
      help={help}
    >
      <Radio.Group
        id={inputId}
        name={inputId}
        value={selectedValue}
        aria-label={hideLabel ? label : undefined}
        aria-labelledby={hideLabel ? undefined : labelId}
        aria-invalid={status === 'error' || undefined}
        aria-describedby={helpId}
        onChange={handleChange}
        onBlur={!readOnly ? handleBlur : undefined}
        style={{ display: 'flex', flexDirection: inline ? 'row' : 'column', gap: 8 }}
        data-test-id={props.testId}
      >
        {options.map(option => (
          <Radio
            key={option.key}
            value={option.key}
            disabled={disabled || readOnly}
            style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}
          >
            {pConn.getLocalizedValue(option.value, localePath, pConn.getLocaleRuleNameFromKeys(localeClass, localeContext, localeName))}
          </Radio>
        ))}
      </Radio.Group>
    </Form.Item>
  );
}

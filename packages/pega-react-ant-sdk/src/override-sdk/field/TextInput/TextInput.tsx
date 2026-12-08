import { useEffect, useState, type ChangeEvent } from 'react';
import { Form, Input } from 'antd';

import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import { getComponentFromMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import type { PConnFieldProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import useStatus from '@pega/react-sdk-components/lib/hooks/useStatus';

export interface TextInputProps extends PConnFieldProps {
  fieldMetadata?: {
    maxLength?: number;
  };
  showFieldMessage?: boolean;
  messageConfig?: {
    content?: string;
    visibility?: boolean;
  };
  variant?: string;
}

export default function TextInput(props: TextInputProps) {
  const {
    getPConnect,
    label,
    required,
    disabled,
    value = '',
    validatemessage,
    readOnly,
    testId,
    fieldMetadata,
    helperText,
    displayMode,
    hideLabel,
    placeholder,
    showFieldMessage,
    messageConfig = {}
  } = props;

  const pConn = getPConnect();
  const actions = pConn.getActionsApi();
  const propName = pConn.getStateProps().value;
  const eligibleForFieldWarning = showFieldMessage && messageConfig.visibility && !readOnly;
  const helperTextToDisplay = validatemessage || (eligibleForFieldWarning ? messageConfig.content : helperText);

  const status = useStatus({
    showFieldMessage,
    messageVisibility: messageConfig.visibility,
    validatemessage,
    readOnly
  });

  const [inputValue, setInputValue] = useState('');
  const maxLength = fieldMetadata?.maxLength;

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  if (displayMode === 'DISPLAY_ONLY') {
    const FieldValueList = getComponentFromMap('FieldValueList');
    return <FieldValueList name={hideLabel ? '' : label} value={value} variant={props.variant} />;
  }

  if (displayMode === 'STACKED_LARGE_VAL') {
    const FieldValueList = getComponentFromMap('FieldValueList');
    return <FieldValueList name={hideLabel ? '' : label} value={value} variant='stacked' />;
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setInputValue(event.target.value);
  }

  function handleBlur() {
    handleEvent(actions, 'changeNblur', propName, inputValue);
  }

  const validateStatus = status === 'error' || status === 'warning' ? status : undefined;
  const inputId = testId ?? propName ?? 'text-input';
  const helpId = helperTextToDisplay ? `${inputId}-help` : undefined;
  const help = helperTextToDisplay ? (
    <span id={helpId} role={status === 'error' ? 'alert' : status === 'warning' ? 'status' : undefined}>
      {helperTextToDisplay}
    </span>
  ) : undefined;

  return (
    <Form.Item
      label={hideLabel ? undefined : label}
      htmlFor={hideLabel ? undefined : inputId}
      required={required}
      validateStatus={validateStatus}
      help={help}
    >
      <Input
        id={inputId}
        name={propName}
        value={inputValue}
        placeholder={placeholder ?? ''}
        size='small'
        variant={readOnly ? 'underlined' : 'outlined'}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        maxLength={maxLength}
        aria-label={hideLabel ? label : undefined}
        aria-invalid={status === 'error' || undefined}
        aria-describedby={helpId}
        data-test-id={testId}
        style={{ minHeight: 44 }}
        onChange={readOnly ? undefined : handleChange}
        onBlur={!readOnly ? handleBlur : undefined}
      />
    </Form.Item>
  );
}

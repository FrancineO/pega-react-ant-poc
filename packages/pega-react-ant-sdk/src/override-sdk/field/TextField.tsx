import { useEffect, useState, type ChangeEvent } from 'react';
import { MailOutlined } from '@ant-design/icons';
import { Form, Input, InputNumber } from 'antd';

import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import { getComponentFromMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import type { PConnFieldProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import useStatus from '@pega/react-sdk-components/lib/hooks/useStatus';

export interface TextFieldProps extends PConnFieldProps {
  fieldMetadata?: {
    maxLength?: number;
  };
  showFieldMessage?: boolean;
  messageConfig?: {
    content?: string;
    visibility?: boolean;
  };
  variant?: string;
  inputType?: 'email' | 'text' | 'url';
  multiline?: boolean;
  integerMode?: boolean;
  readOnlyAsTextInput?: boolean;
}

export default function TextField(props: TextFieldProps) {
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
    messageConfig = {},
    inputType = 'text',
    multiline,
    integerMode,
    readOnlyAsTextInput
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

  const FieldValueList = getComponentFromMap('FieldValueList');
  if (displayMode === 'DISPLAY_ONLY') {
    return <FieldValueList name={hideLabel ? '' : label} value={value} variant={props.variant} />;
  }

  if (displayMode === 'STACKED_LARGE_VAL') {
    return <FieldValueList name={hideLabel ? '' : label} value={value} variant='stacked' />;
  }

  if (readOnly && readOnlyAsTextInput) {
    const TextInput = getComponentFromMap('TextInput');
    return <TextInput {...props} />;
  }

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setInputValue(event.target.value);
  }

  function handleIntegerChange(value: number | string | null) {
    setInputValue(value === null ? '' : String(value));
  }

  function handleBlur() {
    handleEvent(actions, 'changeNblur', propName, inputValue);
  }

  const validateStatus = status === 'error' || status === 'warning' ? status : undefined;
  const inputId = testId ?? propName ?? 'text-field';
  const helpId = helperTextToDisplay ? `${inputId}-help` : undefined;
  const help = helperTextToDisplay ? (
    <span id={helpId} role={status === 'error' ? 'alert' : status === 'warning' ? 'status' : undefined}>
      {helperTextToDisplay}
    </span>
  ) : undefined;
  const commonProps = {
    id: inputId,
    name: propName,
    value: inputValue,
    placeholder: placeholder ?? '',
    size: 'small' as const,
    required,
    disabled,
    readOnly,
    'aria-label': hideLabel ? label : undefined,
    'aria-invalid': status === 'error' || undefined,
    'aria-describedby': helpId,
    'data-test-id': testId,
    style: { minHeight: 44 }
  };

  return (
    <Form.Item
      label={hideLabel ? undefined : label}
      htmlFor={hideLabel ? undefined : inputId}
      required={required}
      validateStatus={validateStatus}
      help={help}
    >
      {integerMode ? (
        <InputNumber
          {...commonProps}
          value={inputValue === '' ? null : inputValue}
          stringMode
          precision={0}
          inputMode='numeric'
          onChange={readOnly ? undefined : handleIntegerChange}
          onBlur={!readOnly ? handleBlur : undefined}
        />
      ) : multiline ? (
        <Input.TextArea
          {...commonProps}
          maxLength={maxLength}
          rows={5}
          onChange={readOnly ? undefined : handleChange}
          onBlur={!readOnly ? handleBlur : undefined}
        />
      ) : (
        <Input
          {...commonProps}
          maxLength={maxLength}
          type={inputType}
          prefix={inputType === 'email' ? <MailOutlined /> : undefined}
          onChange={readOnly ? undefined : handleChange}
          onBlur={!readOnly ? handleBlur : undefined}
        />
      )}
    </Form.Item>
  );
}

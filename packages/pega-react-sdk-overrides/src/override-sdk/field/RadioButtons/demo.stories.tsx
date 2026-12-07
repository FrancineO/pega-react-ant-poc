import type { Meta, StoryObj } from '@storybook/react';
import RadioButtons, { type RadioButtonsProps } from './RadioButtons';

const mockGetPConnect = () => ({
  getActionsApi: () => ({
    updateFieldValue: () => undefined,
    triggerFieldChange: () => undefined
  }),
  getConfigProps: () => ({
    listType: 'associated',
    datasource: [
      { key: 'option-a', value: 'Option A' },
      { key: 'option-b', value: 'Option B' }
    ]
  }),
  getDataObject: () => ({}),
  getStateProps: () => ({ value: 'reason', primaryField: 'label' }),
  getCaseInfo: () => ({ getClassName: () => 'Data-Work' }),
  getRawMetadata: () => ({ config: { value: '.Reason' } }),
  getLocalizedValue: (value: string) => value,
  getLocaleRuleNameFromKeys: () => 'rule',
  getValidationApi: () => ({ validate: () => undefined })
});

const meta: Meta<typeof RadioButtons> = {
  title: 'override/field/RadioButtons',
  component: RadioButtons,
  tags: ['autodocs'],
  args: {
    getPConnect: mockGetPConnect as unknown as RadioButtonsProps['getPConnect'],
    label: 'Reason',
    value: 'option-a',
    required: false,
    disabled: false,
    readOnly: false,
    hideLabel: false,
    validatemessage: '',
    helperText: '',
    inline: false,
    showFieldMessage: false,
    messageConfig: { visibility: false, content: '' }
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text' },
    helperText: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    hideLabel: { control: 'boolean' },
    inline: { control: 'boolean' },
    validatemessage: { control: 'text' }
  },
  parameters: {
    docs: {
      description: {
        component:
          'Ant Design implementation of the Pega RadioButtons field. Pega provides the options, localized labels, value, and field lifecycle.'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof RadioButtons>;

export const Default: Story = {};

export const WithHint: Story = {
  args: { helperText: 'Choose one option.' }
};

export const WithValidationError: Story = {
  args: { validatemessage: 'Choose a reason.' }
};

export const CardVariant: Story = {
  args: {
    variant: 'card',
    datasource: {
      source: [
        { reason: 'option-a', label: 'Option A' },
        { reason: 'option-b', label: 'Option B' }
      ]
    }
  }
};

import type { Meta, StoryObj } from '@storybook/react';
import TextInput, { type TextInputProps } from './TextInput';

const mockGetPConnect = () => ({
  getActionsApi: () => ({
    updateFieldValue: () => undefined,
    triggerFieldChange: () => undefined
  }),
  getStateProps: () => ({ value: 'textInputField' }),
  getComponentName: () => 'TextInput'
});

const meta: Meta<typeof TextInput> = {
  title: 'override/field/TextInput',
  component: TextInput,
  tags: ['autodocs'],
  args: {
    getPConnect: mockGetPConnect as unknown as TextInputProps['getPConnect'],
    label: 'Text input',
    value: '',
    required: false,
    disabled: false,
    readOnly: false,
    hideLabel: false,
    validatemessage: '',
    helperText: '',
    placeholder: '',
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
    validatemessage: { control: 'text' },
    placeholder: { control: 'text' }
  },
  parameters: {
    docs: {
      description: {
        component:
          'Ant Design implementation of the Pega single-line TextInput field. Pega owns the field value and lifecycle; Ant Design provides the presentation.'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof TextInput>;

export const Default: Story = {};

export const WithHint: Story = {
  args: { helperText: 'Enter a single-line text value.' }
};

export const WithValidationError: Story = {
  args: { validatemessage: 'This field is required.' }
};

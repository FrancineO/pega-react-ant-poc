import type { Meta, StoryObj } from '@storybook/react';
import Integer from './Integer';
import type { TextFieldProps } from '../TextField';

const mockGetPConnect = () => ({
  getActionsApi: () => ({ updateFieldValue: () => undefined, triggerFieldChange: () => undefined }),
  getStateProps: () => ({ value: 'integerField' }),
  getComponentName: () => 'Integer'
});

const meta: Meta<typeof Integer> = {
  title: 'override/field/Integer',
  component: Integer,
  tags: ['autodocs'],
  args: {
    getPConnect: mockGetPConnect as unknown as TextFieldProps['getPConnect'],
    label: 'Quantity',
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
  }
};

export default meta;
type Story = StoryObj<typeof Integer>;

export const Default: Story = {};

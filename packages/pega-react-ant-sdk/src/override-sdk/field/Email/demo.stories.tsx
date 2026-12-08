import type { Meta, StoryObj } from '@storybook/react';
import Email from './Email';
import type { TextFieldProps } from '../TextField';

const mockGetPConnect = () => ({
  getActionsApi: () => ({ updateFieldValue: () => undefined, triggerFieldChange: () => undefined }),
  getStateProps: () => ({ value: 'emailField' }),
  getComponentName: () => 'Email'
});

const meta: Meta<typeof Email> = {
  title: 'override/field/Email',
  component: Email,
  tags: ['autodocs'],
  args: {
    getPConnect: mockGetPConnect as unknown as TextFieldProps['getPConnect'],
    label: 'Email',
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
type Story = StoryObj<typeof Email>;

export const Default: Story = {};
export const WithHint: Story = { args: { helperText: 'name@example.com' } };

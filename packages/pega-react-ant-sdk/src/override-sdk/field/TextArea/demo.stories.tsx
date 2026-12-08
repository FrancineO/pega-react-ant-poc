import type { Meta, StoryObj } from '@storybook/react';
import TextArea from './TextArea';
import type { TextFieldProps } from '../TextField';

const mockGetPConnect = () => ({
  getActionsApi: () => ({ updateFieldValue: () => undefined, triggerFieldChange: () => undefined }),
  getStateProps: () => ({ value: 'textAreaField' }),
  getComponentName: () => 'TextArea'
});

const meta: Meta<typeof TextArea> = {
  title: 'override/field/TextArea',
  component: TextArea,
  tags: ['autodocs'],
  args: {
    getPConnect: mockGetPConnect as unknown as TextFieldProps['getPConnect'],
    label: 'Description',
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
type Story = StoryObj<typeof TextArea>;

export const Default: Story = {};
export const WithHint: Story = { args: { helperText: 'Add a short description.' } };

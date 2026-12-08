import type { Meta, StoryObj } from '@storybook/react';
import URL from './URL';
import type { TextFieldProps } from '../TextField';

const mockGetPConnect = () => ({
  getActionsApi: () => ({ updateFieldValue: () => undefined, triggerFieldChange: () => undefined }),
  getStateProps: () => ({ value: 'urlField' }),
  getComponentName: () => 'URL'
});

const meta: Meta<typeof URL> = {
  title: 'override/field/URL',
  component: URL,
  tags: ['autodocs'],
  args: {
    getPConnect: mockGetPConnect as unknown as TextFieldProps['getPConnect'],
    label: 'Website',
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
type Story = StoryObj<typeof URL>;

export const Default: Story = {};
export const WithHint: Story = { args: { helperText: 'https://example.com' } };

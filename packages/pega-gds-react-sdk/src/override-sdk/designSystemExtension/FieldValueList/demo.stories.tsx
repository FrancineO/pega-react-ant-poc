import type { Meta, StoryObj } from '@storybook/react';
import FieldValueList from './FieldValueList';

const meta: Meta<typeof FieldValueList> = {
  title: 'override/designSystemExtension/FieldValueList',
  component: FieldValueList,
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof FieldValueList>;

export const Inline: Story = {
  args: { name: 'Case ID', value: 'C-12345' }
};

export const Stacked: Story = {
  args: { name: 'Status', value: 'In progress', variant: 'stacked' }
};

export const Compact: Story = {
  args: { name: 'Priority', value: 'Urgent', variant: 'inline-compact' }
};

export const EmptyValue: Story = {
  args: { name: 'Reference', value: '' }
};

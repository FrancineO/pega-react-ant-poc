import type { Meta, StoryObj } from '@storybook/react';
import TextContent, { type TextContentProps } from './TextContent';

const meta: Meta<typeof TextContent> = {
  title: 'override/field/TextContent',
  component: TextContent,
  tags: ['autodocs'],
  args: {
    content: 'Section heading',
    displayAs: 'Heading 2'
  } as TextContentProps
};

export default meta;
type Story = StoryObj<typeof TextContent>;

export const Heading: Story = {};
export const Paragraph: Story = { args: { content: 'Supporting text.', displayAs: 'Paragraph' } };

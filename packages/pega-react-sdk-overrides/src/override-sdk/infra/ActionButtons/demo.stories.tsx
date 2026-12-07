import type { Meta, StoryObj } from '@storybook/react';
import ActionButtons from './ActionButtons';

const meta: Meta<typeof ActionButtons> = {
  title: 'override/infra/ActionButtons',
  component: ActionButtons,
  tags: ['autodocs'],
  args: {
    arSecondaryButtons: [
      { name: 'Cancel', jsAction: 'cancel' },
      { name: 'Save draft', jsAction: 'saveDraft' }
    ],
    arMainButtons: [
      { name: 'Save', jsAction: 'save' },
      { name: 'Submit', jsAction: 'submit' }
    ],
    onButtonPress: (action, type) => console.log('Button pressed', action, type)
  }
};

export default meta;
type Story = StoryObj<typeof ActionButtons>;

export const Default: Story = {};

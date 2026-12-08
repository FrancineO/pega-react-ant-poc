import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import ActionButtons from './ActionButtons';

describe('ActionButtons override', () => {
  const onButtonPress = jest.fn();
  const getLocaleValue = jest.fn((value: string) => `Localized ${value}`);

  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(window, 'PCore', {
      configurable: true,
      value: {
        getLocaleUtils: () => ({
          getLocaleValue
        })
      }
    });
  });

  it('localizes buttons and sends the SDK action with its button group', () => {
    render(
      <ActionButtons
        arSecondaryButtons={[{ name: 'Cancel', jsAction: 'cancel' }]}
        arMainButtons={[{ name: 'Submit', jsAction: 'submit' }]}
        onButtonPress={onButtonPress}
      />
    );

    const secondaryButton = screen.getByRole('button', { name: 'Localized Cancel' });
    const mainButton = screen.getByRole('button', { name: 'Localized Submit' });

    expect(secondaryButton).not.toHaveClass('ant-btn-primary');
    expect(mainButton).toHaveClass('ant-btn-primary');
    expect(getLocaleValue).toHaveBeenCalledWith('Cancel', 'Assignment');
    expect(getLocaleValue).toHaveBeenCalledWith('Submit', 'Assignment');

    fireEvent.click(secondaryButton);
    fireEvent.click(mainButton);

    expect(onButtonPress).toHaveBeenNthCalledWith(1, 'cancel', 'secondary');
    expect(onButtonPress).toHaveBeenNthCalledWith(2, 'submit', 'primary');
  });

  it('renders empty button groups when none are provided', () => {
    render(<ActionButtons onButtonPress={onButtonPress} />);

    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});

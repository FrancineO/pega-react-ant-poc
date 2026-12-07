import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import type { PConnFieldProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import TextInput from './TextInput';

jest.mock('@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map', () => ({
  getComponentFromMap:
    () =>
    ({ name: fieldName, value, variant }: { name: string; value: string; variant?: string }) => (
      <div data-test-id='field-value-list' data-variant={variant ?? ''}>
        {fieldName}: {value}
      </div>
    )
}));

jest.mock('@pega/react-sdk-components/lib/components/helpers/event-utils', () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock('@pega/react-sdk-components/lib/hooks/useStatus', () => ({
  __esModule: true,
  default: ({
    showFieldMessage,
    messageVisibility,
    validatemessage,
    readOnly
  }: {
    showFieldMessage?: boolean;
    messageVisibility?: boolean;
    validatemessage?: string;
    readOnly?: boolean;
  }) => {
    if (validatemessage) return 'error';
    if (showFieldMessage && messageVisibility && !readOnly) return 'warning';
    return undefined;
  }
}));

const mockGetPConnect = () =>
  ({
    getActionsApi: () => ({
      updateFieldValue: jest.fn(),
      triggerFieldChange: jest.fn()
    }),
    getStateProps: () => ({ value: 'testField' }),
    getComponentName: () => 'TextInput'
  }) as unknown as ReturnType<PConnFieldProps['getPConnect']>;

const defaultProps = {
  getPConnect: mockGetPConnect,
  label: 'Event name',
  required: false,
  disabled: false,
  value: '',
  validatemessage: '',
  onChange: () => undefined,
  readOnly: false,
  testId: 'text-input',
  helperText: '',
  hideLabel: false
};

describe('TextInput override', () => {
  beforeAll(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn()
      }))
    });
  });

  beforeEach(() => jest.clearAllMocks());

  it('renders the labeled Ant Design input and syncs updated values', () => {
    const { rerender } = render(<TextInput {...defaultProps} />);

    expect(screen.getByRole('textbox', { name: 'Event name' })).toHaveValue('');
    rerender(<TextInput {...defaultProps} value='Pega' />);
    expect(screen.getByRole('textbox', { name: 'Event name' })).toHaveValue('Pega');
  });

  it('associates the validation message with the input and announces the error', () => {
    render(<TextInput {...defaultProps} validatemessage='Enter an event name' />);

    const input = screen.getByRole('textbox', { name: 'Event name' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'text-input-help');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter an event name');
  });

  it('shows helper text and supports hidden labels accessibly', () => {
    const { rerender } = render(<TextInput {...defaultProps} helperText='Your hint' />);
    expect(screen.getByText('Your hint')).toBeInTheDocument();

    rerender(<TextInput {...defaultProps} hideLabel />);
    expect(screen.queryByText('Event name')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Event name' })).toBeInTheDocument();
  });

  it('applies disabled, read-only, placeholder, and maxLength props', () => {
    const { rerender } = render(<TextInput {...defaultProps} disabled placeholder='Enter a value' fieldMetadata={{ maxLength: 20 }} />);
    const input = screen.getByRole('textbox', { name: 'Event name' });
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute('placeholder', 'Enter a value');
    expect(input).toHaveAttribute('maxlength', '20');
    expect(input).toHaveStyle({ minHeight: '44px' });

    rerender(<TextInput {...defaultProps} readOnly />);
    expect(screen.getByRole('textbox', { name: 'Event name' })).toHaveAttribute('readonly');
  });

  it('calls the Pega change-and-blur lifecycle with the current value', () => {
    render(<TextInput {...defaultProps} />);
    const input = screen.getByRole('textbox', { name: 'Event name' });
    fireEvent.change(input, { target: { value: 'Updated' } });
    fireEvent.blur(input);

    expect(handleEvent).toHaveBeenCalledWith(expect.anything(), 'changeNblur', 'testField', 'Updated');
  });

  it('renders Pega display modes through FieldValueList', () => {
    const { rerender } = render(<TextInput {...defaultProps} value='Read value' displayMode='DISPLAY_ONLY' />);
    expect(screen.getByTestId('field-value-list')).toHaveTextContent('Event name: Read value');

    rerender(<TextInput {...defaultProps} value='Read value' displayMode='STACKED_LARGE_VAL' />);
    expect(screen.getByTestId('field-value-list')).toHaveAttribute('data-variant', 'stacked');
  });
});

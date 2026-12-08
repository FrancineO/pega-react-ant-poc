import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import type { PConnFieldProps, PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import TextArea from './TextArea';
import Email from './Email';
import URL from './URL';
import Integer from './Integer';
import TextContent from './TextContent';

jest.mock('@ant-design/icons', () => ({ MailOutlined: () => null }));

jest.mock('@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map', () => ({
  getComponentFromMap: (componentName: string) => {
    const React = jest.requireActual<typeof import('react')>('react');
    return ({ name, value, variant }: { name?: string; value?: string; variant?: string }) =>
      React.createElement(
        'div',
        { 'data-test-id': componentName === 'TextInput' ? 'mapped-text-input' : 'field-value-list' },
        `${name ?? ''}: ${value ?? ''} ${variant ?? ''}`
      );
  }
}));

jest.mock('@pega/react-sdk-components/lib/components/helpers/event-utils', () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock('@pega/react-sdk-components/lib/hooks/useStatus', () => ({
  __esModule: true,
  default: ({ validatemessage }: { validatemessage?: string }) => (validatemessage ? 'error' : undefined)
}));

const mockGetPConnect = () =>
  ({
    getActionsApi: () => ({
      updateFieldValue: jest.fn(),
      triggerFieldChange: jest.fn()
    }),
    getStateProps: () => ({ value: 'testField' }),
    getComponentName: () => 'TextField'
  }) as unknown as ReturnType<PConnFieldProps['getPConnect']>;

const defaultProps = {
  getPConnect: mockGetPConnect,
  label: 'Contact',
  required: false,
  disabled: false,
  value: '',
  validatemessage: '',
  onChange: () => undefined,
  readOnly: false,
  testId: 'contact-field',
  helperText: '',
  hideLabel: false
};

describe('text-like field overrides', () => {
  beforeAll(() => {
    class MockResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }

    Object.defineProperty(window, 'ResizeObserver', { writable: true, value: MockResizeObserver });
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

  it('renders TextArea and sends the current value on blur', () => {
    render(<TextArea {...defaultProps} fieldMetadata={{ maxLength: 40 }} />);
    const input = screen.getByRole('textbox', { name: 'Contact' });

    expect(input).toHaveAttribute('maxlength', '40');
    fireEvent.change(input, { target: { value: 'A note' } });
    fireEvent.blur(input);

    expect(handleEvent).toHaveBeenCalledWith(expect.anything(), 'changeNblur', 'testField', 'A note');
  });

  it('uses email and URL input types and delegates read-only display to TextInput', () => {
    const { rerender } = render(<Email {...defaultProps} />);
    expect(screen.getByRole('textbox', { name: 'Contact' })).toHaveAttribute('type', 'email');

    rerender(<URL {...defaultProps} />);
    expect(screen.getByRole('textbox', { name: 'Contact' })).toHaveAttribute('type', 'url');

    rerender(<Email {...defaultProps} readOnly />);
    expect(screen.getByTestId('mapped-text-input')).toBeInTheDocument();
  });

  it('uses InputNumber and posts integer values as strings', () => {
    render(<Integer {...defaultProps} />);
    const input = screen.getByRole('spinbutton', { name: 'Contact' });
    fireEvent.change(input, { target: { value: '123' } });
    fireEvent.blur(input);

    expect(input).toHaveValue('123');
    expect(handleEvent).toHaveBeenCalledWith(expect.anything(), 'changeNblur', 'testField', '123');
  });

  it('renders TextContent with the requested heading level', () => {
    const props = {
      ...defaultProps,
      content: 'Section title',
      displayAs: 'Heading 2'
    } as PConnProps & { content: string; displayAs: 'Heading 2' };
    render(<TextContent {...props} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Section title' })).toBeInTheDocument();
  });
});

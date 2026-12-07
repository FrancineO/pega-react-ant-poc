import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import type { PConnFieldProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import RadioButtons from './RadioButtons';

jest.mock('@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map', () => ({
  getComponentFromMap:
    () =>
    ({ name, value, variant }: { name: string; value: string; variant?: string }) => (
      <div data-test-id='field-value-list' data-variant={variant ?? ''}>
        {name}: {value}
      </div>
    )
}));

jest.mock('@pega/react-sdk-components/lib/components/field/SelectableCard/utils', () => ({
  resolveReferenceFields: () => [{ id: 'brand-detail', name: 'Brand', value: 'Contoso' }]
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

jest.mock('@pega/react-sdk-components/lib/components/helpers/utils', () => ({
  __esModule: true,
  default: {
    getOptionList: () => [
      { key: 'option-a', value: 'Option A' },
      { key: 'option-b', value: 'Option B' }
    ]
  }
}));

const mockValidate = jest.fn();
const mockGetPConnect = () =>
  ({
    getActionsApi: () => ({
      updateFieldValue: jest.fn(),
      triggerFieldChange: jest.fn()
    }),
    getConfigProps: () => ({}),
    getDataObject: () => ({}),
    getStateProps: () => ({ value: 'reason', primaryField: 'label' }),
    getCaseInfo: () => ({ getClassName: () => 'Data-Work' }),
    getRawMetadata: () => ({ config: { value: '.Reason' } }),
    getLocalizedValue: (value: string) => value,
    getLocaleRuleNameFromKeys: () => 'rule',
    getValidationApi: () => ({ validate: mockValidate })
  }) as unknown as ReturnType<PConnFieldProps['getPConnect']>;

const defaultProps = {
  getPConnect: mockGetPConnect,
  label: 'Reason',
  required: false,
  disabled: false,
  value: 'option-a',
  validatemessage: '',
  onChange: () => undefined,
  readOnly: false,
  testId: 'reason-radio',
  helperText: '',
  hideLabel: false,
  inline: false
};

describe('RadioButtons override', () => {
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

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders Pega options and syncs updated values', () => {
    const { rerender } = render(<RadioButtons {...defaultProps} />);

    expect(screen.getByRole('radio', { name: 'Option A' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Option B' })).not.toBeChecked();

    rerender(<RadioButtons {...defaultProps} value='option-b' />);
    expect(screen.getByRole('radio', { name: 'Option B' })).toBeChecked();
  });

  it('posts the selected option and validates on blur', () => {
    render(<RadioButtons {...defaultProps} />);

    fireEvent.click(screen.getByRole('radio', { name: 'Option B' }));
    fireEvent.blur(screen.getByRole('radio', { name: 'Option B' }));

    expect(handleEvent).toHaveBeenCalledWith(expect.anything(), 'changeNblur', 'reason', 'option-b');
    expect(mockValidate).toHaveBeenCalledWith('option-b', '');
  });

  it('associates errors and hints with the radio group', () => {
    const { rerender } = render(<RadioButtons {...defaultProps} validatemessage='Choose a reason.' />);
    const group = screen.getByRole('radiogroup', { name: 'Reason' });

    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAttribute('aria-describedby', 'reason-radio-help');
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a reason.');

    rerender(<RadioButtons {...defaultProps} helperText='Select one option.' />);
    expect(screen.getByText('Select one option.')).toBeInTheDocument();
  });

  it('disables options for disabled, read-only, and hidden-label fields accessibly', () => {
    const { rerender } = render(<RadioButtons {...defaultProps} disabled />);
    expect(screen.getByRole('radio', { name: 'Option A' })).toBeDisabled();

    rerender(<RadioButtons {...defaultProps} readOnly hideLabel />);
    expect(screen.getByRole('radiogroup', { name: 'Reason' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Option A' })).toBeDisabled();
  });

  it('renders display modes through FieldValueList', () => {
    const { rerender } = render(<RadioButtons {...defaultProps} displayMode='DISPLAY_ONLY' />);
    expect(screen.getByTestId('field-value-list')).toHaveTextContent('Reason: option-a');

    rerender(<RadioButtons {...defaultProps} displayMode='STACKED_LARGE_VAL' />);
    expect(screen.getByTestId('field-value-list')).toHaveAttribute('data-variant', 'stacked');
  });

  it('renders card options with Ant Design radios and preserves selection events', () => {
    render(
      <RadioButtons
        {...defaultProps}
        variant='card'
        datasource={{
          source: [
            { reason: 'option-a', label: 'Option A' },
            { reason: 'option-b', label: 'Option B' }
          ]
        }}
      />
    );

    expect(screen.getAllByText('Contoso')).toHaveLength(2);
    expect(screen.getByRole('radio', { name: /Option A/ })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: /Option B/ }));

    expect(handleEvent).toHaveBeenCalledWith(expect.anything(), 'changeNblur', 'reason', 'option-b');
    expect(screen.getByRole('radio', { name: /Option B/ })).toBeChecked();
  });
});

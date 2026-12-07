import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import FieldValueList from './FieldValueList';

jest.mock('./FieldValueList.css', () => ({}));

describe('FieldValueList override', () => {
  it('renders the label and value with description semantics', () => {
    render(<FieldValueList name='Case ID' value='C-12345' />);

    expect(screen.getByText('Case ID').closest('dt')).toBeInTheDocument();
    expect(screen.getByText('C-12345').closest('dd')).toBeInTheDocument();
  });

  it('renders stacked values and empty-value fallback', () => {
    const { rerender } = render(<FieldValueList name='Status' value='Open' variant='stacked' />);
    expect(screen.getByText('Status').closest('dl')).toHaveClass('field-value-list--stacked');

    rerender(<FieldValueList name='Reference' value='' />);
    expect(screen.getByText('---')).toBeInTheDocument();
  });

  it('renders compact labels with a colon', () => {
    render(<FieldValueList name='Priority' value='Urgent' variant='inline-compact' />);
    expect(screen.getByText('Priority:')).toBeInTheDocument();
  });

  it('renders rich text and values without a label', () => {
    const { rerender } = render(<FieldValueList name='Notes' value='<ul><li>First</li></ul>' isHtml />);
    expect(screen.getByText('First').closest('ul')).toBeInTheDocument();

    rerender(<FieldValueList value='No label' />);
    expect(screen.getByText('No label').closest('dl')).not.toBeInTheDocument();
  });
});

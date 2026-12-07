import { Typography } from 'antd';
import type { ReactNode } from 'react';
import './FieldValueList.css';

interface FieldValueListProps {
  name?: string;
  value: ReactNode;
  variant?: string;
  isHtml?: boolean;
}

function formatItemValue(value: ReactNode) {
  return value === undefined || value === '' ? '---' : value;
}

export default function FieldValueList({ name, value, variant = 'inline', isHtml = false }: FieldValueListProps) {
  const isCompact = variant === 'inline-compact';
  const isStacked = variant === 'stacked';
  const formattedValue = formatItemValue(value);
  const className = `field-value-list field-value-list--${isStacked ? 'stacked' : isCompact ? 'inline-compact' : 'inline'}${name ? '' : ' field-value-list--no-label'}`;
  const renderedValue = isHtml ? (
    <div className='field-value-list__html' dangerouslySetInnerHTML={{ __html: String(formattedValue) }} />
  ) : (
    <Typography.Text style={isStacked ? { fontSize: 20 } : undefined}>{formattedValue}</Typography.Text>
  );

  if (!name) {
    return <div className={className}>{renderedValue}</div>;
  }

  return (
    <dl className={className}>
      <dt className='field-value-list__label'>
        <Typography.Text type='secondary'>
          {name}
          {isCompact ? ':' : ''}
        </Typography.Text>
      </dt>
      <dd className='field-value-list__value'>{renderedValue}</dd>
    </dl>
  );
}

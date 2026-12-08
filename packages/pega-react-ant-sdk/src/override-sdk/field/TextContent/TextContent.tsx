import { Typography } from 'antd';
import type { PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';

export interface TextContentProps extends PConnProps {
  content: string;
  displayAs: 'Paragraph' | 'Heading 1' | 'Heading 2' | 'Heading 3' | 'Heading 4';
}

export default function TextContent({ content, displayAs }: TextContentProps) {
  const headingLevel = {
    'Heading 1': 1,
    'Heading 2': 2,
    'Heading 3': 3,
    'Heading 4': 4
  }[displayAs];

  if (headingLevel) {
    return <Typography.Title level={headingLevel}>{content}</Typography.Title>;
  }

  return <Typography.Paragraph>{content}</Typography.Paragraph>;
}

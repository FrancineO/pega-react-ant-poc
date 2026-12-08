import { Button, Divider, Space } from 'antd';

interface ActionButtonConfig {
  name: string;
  jsAction: string;
}

interface ActionButtonsProps {
  arMainButtons?: ActionButtonConfig[];
  arSecondaryButtons?: ActionButtonConfig[];
  onButtonPress: (action: string, buttonType: 'primary' | 'secondary') => void;
}

export default function ActionButtons({ arMainButtons = [], arSecondaryButtons = [], onButtonPress }: ActionButtonsProps) {
  const localizedValue = PCore.getLocaleUtils().getLocaleValue;
  const localeCategory = 'Assignment';

  return (
    <>
      <Divider style={{ marginBlock: 10 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <Space wrap>
          {arSecondaryButtons.map(button => (
            <Button key={button.name} onClick={() => onButtonPress(button.jsAction, 'secondary')}>
              {localizedValue(button.name, localeCategory)}
            </Button>
          ))}
        </Space>
        <Space wrap>
          {arMainButtons.map(button => (
            <Button key={button.name} type='primary' onClick={() => onButtonPress(button.jsAction, 'primary')}>
              {localizedValue(button.name, localeCategory)}
            </Button>
          ))}
        </Space>
      </div>
    </>
  );
}

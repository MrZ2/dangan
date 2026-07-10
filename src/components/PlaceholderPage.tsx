import React from 'react';
import { SmileOutlined } from '@ant-design/icons';

interface PlaceholderPageProps {
  title?: string;
  icon?: React.ReactNode;
  description?: string;
}

const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title = '功能开发中',
  icon = <SmileOutlined />,
  description = '该功能模块正在开发中，敬请期待...',
}) => {
  return (
    <div className="placeholder-page">
      <div className="placeholder-box">
        <div className="ph-icon">{icon}</div>
        <div className="ph-title">{title}</div>
        <div className="ph-desc">{description}</div>
      </div>
    </div>
  );
};

export default PlaceholderPage;

import React, { memo } from 'react';
import { Typography } from 'antd';
import { isNullOrEmpty } from 'commons/utils';

const { Text } = Typography;
const CopyableLabel = (props) => {
  const isShowCopyIcon = !isNullOrEmpty(props?.children) ? true : false;
  return <Text copyable={isShowCopyIcon}>{props?.children}</Text>;
};

export default memo(CopyableLabel);

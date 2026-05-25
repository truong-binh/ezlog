import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Button } from 'reactstrap';
import { visibleModalCommonsInfo } from 'actions';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';

const BaseInfoModalBtn = ({ title, modalTitle, tooltip }) => {
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const toggle = () => setTooltipOpen(!tooltipOpen);
  const dispatch = useDispatch();
  const handleOpenModal = () => {
    dispatch(visibleModalCommonsInfo({ visible: true, title: modalTitle }));
  };
  return (
    <div>
      <Tooltip title={tooltip}>
        <Button className="second-btn" onClick={handleOpenModal}>
          <InfoCircleOutlined /> {title}
        </Button>
      </Tooltip>
      {/* <Tooltip
        placement="top"
        isOpen={tooltipOpen}
        target="Tooltip"
        toggle={toggle}
      >
        {tooltip}
      </Tooltip> */}
    </div>
    
  );
};

export default BaseInfoModalBtn;

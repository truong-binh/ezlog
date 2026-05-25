import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Button, Divider, Row, Steps } from 'antd';

export default function StepStatus({ handleSubmit, dataDetail }) {
  const { statusInfoDriverPlan } = useSelector((state) => {
    return state.statusInfoStore;
  });
  const items = statusInfoDriverPlan?.data?.map((item) => {
    return { title: item.Abbr, value: item.Id, disabled: item.Id === 35 ? true : false };
  });
  const currentIndex = items.findIndex((item) => {
    return item.value === dataDetail?.TrunckingStatus?.Id;
  });
  const [current, setCurrent] = useState(currentIndex !== -1 ? currentIndex : 0);
  const onChange = (value) => {
    setCurrent(value);
  };
  return (
    <>
      <Steps direction="vertical" current={current} onChange={onChange} items={items} />
      <Row justify="end">
        <Button
          onClick={() => {
            handleSubmit(items[current]);
          }}
          type="primary"
        >
          Lưu
        </Button>
      </Row>
    </>
  );
}

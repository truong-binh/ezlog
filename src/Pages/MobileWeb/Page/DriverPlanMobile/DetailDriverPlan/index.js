import React from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { Tabs } from 'antd';
import PageCommons from 'Pages/MobileWeb/Page/PageCommons';

import DetailDriverPlan from './DetailDriverPlan';
import PayFor from './PayFor';
import RoadMoney from './RoadMoney';

export default function Index() {
  const history = useHistory();

  const goBack = () => {
    history.goBack();
  };
  const items = [
    {
      key: '1',
      label: `Thông tin`,
      children: <DetailDriverPlan />
    },
    {
      key: '2',
      label: `Tiền đường`,
      children: <RoadMoney />
    },
    {
      key: '3',
      label: `Chi trả hộ`,
      children: <PayFor />
    }
  ];
  const onChange = (key) => {
    console.log(key);
  };

  return (
    <PageCommons transportCode={''} icon="fa fa-arrow-left" goBackLink={() => goBack}>
      <Tabs defaultActiveKey="1" items={items} onChange={onChange} />
    </PageCommons>
  );
}

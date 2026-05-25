import React from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { Tabs } from 'antd';
import PageCommons from 'Pages/MobileWeb/Page/PageCommons';

import RepairOfTheDay from './DetailRepairMobile/RepairOfTheDay';
import SuggestRepair from './DetailRepairMobile/SuggestRepair';

export default function Index() {
  const history = useHistory();
  const goBack = () => {
    history.goBack();
  };

  const items = [
    {
      key: '1',
      label: `Đề xuất sửa chữa`,
      children: <SuggestRepair />
    },
    {
      key: '2',
      label: `Sửa chữa ngày`,
      children: <RepairOfTheDay />
    },
    {
      disabled: true,
      key: '3',
      label: `Hóa đơn sủa chữa`,
      children: ' <PayFor />'
    }
  ];
  return (
    <PageCommons transportCode={''} icon="fa fa-arrow-left" goBackLink={() => goBack}>
      <Tabs defaultActiveKey="1" items={items} />
    </PageCommons>
  );
}

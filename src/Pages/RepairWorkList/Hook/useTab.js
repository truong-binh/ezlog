import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchSetupDialogColumns } from 'actions';
import { SCREEN_NAME } from 'const/common';

const TAB = [
  {
    Name: 'Chờ duyệt',
    Id: 1,
    key: SCREEN_NAME.REPAIR_WORK_LIST.key,
    value: SCREEN_NAME.REPAIR_WORK_LIST.value
  },
  {
    Name: 'Duyệt sửa chữa',
    Id: 2,
    key: SCREEN_NAME.REPAIR_WORK_LIST_2.key,
    value: SCREEN_NAME.REPAIR_WORK_LIST_2.value
  },
  {
    Name: 'Có thể khắc phục tạm thời',
    Id: 3,
    key: SCREEN_NAME.REPAIR_WORK_LIST_3.key,
    value: SCREEN_NAME.REPAIR_WORK_LIST_3.value
  }
];

export default function useTab(routeParams) {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState(routeParams?.plateNo ? TAB[1] : TAB[0]);

  const handleSetActiveTab = useCallback((item) => {
    setActiveTab(item);
  }, []);

  useEffect(() => {
    dispatch(fetchSetupDialogColumns(activeTab.key));
  }, [activeTab]);

  return {
    tab: TAB,
    activeTab,
    handleSetActiveTab
  };
}

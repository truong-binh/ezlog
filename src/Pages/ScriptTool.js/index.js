import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { Nav, NavItem, NavLink, Row, TabContent, TabPane } from 'reactstrap';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { QUOTATION_LIST_NOTIFICATION_TOAST } from 'Pages/Repair/PurchasingAndQuotation/components';
import { toastError, toastInfo } from 'views/renderToast';

import ChargesRunAgain from './ChargesRunAgain/ChargesRunAgain';
import OilPriceManagmentScriptTool from './OilPriceManagement';
import OderManagement from './OrderManagement';

export default function ScriptTool({ onSearchOrdermanagermantInput, ORDER_MANAGEMENT_RETAIL }) {
  const [activeTab, setActiveTab] = useState(1);

  const toastError = (msg) => {
    toast.error(msg, { autoClose: TIME_SHOW_ALERT_MESS });
  };

  const toastSuccess = (msg) => {
    toast.info(msg, { autoClose: TIME_SHOW_ALERT_MESS });
  };

  const scriptTabs = [
    {
      Id: 1,
      name: 'Đổi mã lô',
      element: (
        <OderManagement
          onSearchOrdermanagermantInput={onSearchOrdermanagermantInput}
          ORDER_MANAGEMENT_RETAIL={ORDER_MANAGEMENT_RETAIL}
          toastSuccess={toastSuccess}
          toastError={toastError}
        />
      )
    },
    {
      Id: 2,
      name: 'Giá dầu',
      element: <OilPriceManagmentScriptTool toastSuccess={toastSuccess} toastError={toastError} />
    }
    // {
    //   Id: 3,
    //   name: 'Chạy lại cước',
    //   element: <ChargesRunAgain toastSuccess={toastSuccess} toastError={toastError} />
    // }
    // { Id: 3, name: 'Chỉnh cước' },
    // { Id: 4, name: '...' }
  ];

  const handleClickTab = (active) => {
    setActiveTab(active);
  };
  return (
    <div>
      <Nav tabs>
        {scriptTabs.map((item, index) => {
          return (
            <NavItem
              onClick={() => {
                handleClickTab(item.Id);
              }}
              key={index}
            >
              <NavLink className={activeTab === item.Id ? 'active' : ''}>{item.name}</NavLink>
            </NavItem>
          );
        })}
      </Nav>
      <TabContent activeTab={activeTab}>
        {scriptTabs.map((item, index) => {
          return (
            <TabPane key={index} tabId={item.Id}>
              {item.element ?? `Tab ${item.Id} đang phát triển -...`}
            </TabPane>
          );
        })}
      </TabContent>
    </div>
  );
}

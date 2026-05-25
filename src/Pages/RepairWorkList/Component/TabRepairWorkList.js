import React from 'react';
import { Nav, NavItem, NavLink, TabContent, TabPane } from 'reactstrap';

import Table from './Table';

export default function TabRepairWorkList({
  data,
  isLoading,
  handleSetSearchValue,
  handleOpenModal,
  handleOpenModalPayment,
  handleSearch,
  tab,
  directorUser,
  routeParams
}) {
  const { tab: displayTab, activeTab, handleSetActiveTab } = tab;
  return (
    <div>
      <Nav tabs>
        {displayTab.map((item, i) => {
          return (
            <NavItem key={i}>
              <NavLink
                key={item.Id}
                onClick={() => {
                  handleSetActiveTab(item);
                  handleSetSearchValue({ Mode: item.Id, page: 1 });
                }}
                className={activeTab.Id === item.Id ? 'active ' : ''}
                style={{ cursor: 'pointer ' }}
              >
                {item.Name}
              </NavLink>
            </NavItem>
          );
        })}
      </Nav>
      <TabContent activeTab={activeTab.Id}>
        {displayTab.map((item) => {
          return (
            <TabPane key={item.Id} tabId={item.Id}>
              {' '}
              <Table
                data={data}
                isLoading={isLoading}
                handleOpenModal={handleOpenModal}
                handleOpenModalPayment={handleOpenModalPayment}
                handleSearch={handleSearch}
                keyScreenName={activeTab.key}
                directorUser={directorUser}
                handleSetSearchValue={handleSetSearchValue}
                routeParams={routeParams}
              />
            </TabPane>
          );
        })}
      </TabContent>
    </div>
  );
}

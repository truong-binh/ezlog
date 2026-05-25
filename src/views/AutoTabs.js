import React, { useState } from 'react';
import { TabContent, TabPane } from 'reactstrap';
import CIcon from '@coreui/icons-react';
import { CNav, CNavItem, CNavLink, CTabs } from '@coreui/react';
import PropTypes from 'prop-types';

const AutoTabs = ({ tabs, tabProps, onChangeActiveTab, ...props }) => {
  const [activeTab, setActiveTab] = useState(0);
  function renderTabs() {
    return (
      <CNav variant="tabs" className="nav-underline nav-underline-primary">
        {tabs.map((tab, tabIndex) => (
          <CNavItem key={tabIndex}>
            <CNavLink
              active={activeTab === tabIndex}
              onClick={() => {
                setActiveTab(tabIndex);
                if (onChangeActiveTab) {
                  onChangeActiveTab(tabIndex);
                }
              }}
            >
              {tab.icon && <CIcon name={tab.icon} alt="" />}
              {tab.name}
            </CNavLink>
          </CNavItem>
        ))}
      </CNav>
    );
  }

  function renderTabPanes() {
    return (
      <TabContent activeTab={activeTab} style={{ overflow: 'scroll' }}>
        {tabs.map((tab, tabIndex) => {
          return (
            <TabPane key={tabIndex} tabId={tabIndex}>
              <tab.component {...props} {...(tabProps?.[tabIndex] ?? {})} />
            </TabPane>
          );
        })}
      </TabContent>
    );
  }
  return (
    <CTabs>
      {renderTabs()}
      {renderTabPanes()}
    </CTabs>
  );
};

AutoTabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      icon: PropTypes.string,
      component: PropTypes.elementType
    })
  ),
  tabProps: PropTypes.arrayOf(PropTypes.object)
};

export default React.memo(AutoTabs);

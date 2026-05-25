import React, { memo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import {
  CCreateElement,
  CSidebar,
  CSidebarNav,
  CSidebarNavDivider,
  CSidebarNavDropdown,
  CSidebarNavItem,
  CSidebarNavTitle
} from '@coreui/react';
import { excelDefaultData } from 'actions/excelActive';
import { getLocalStorageItem } from 'commons/localStorageUtils';
import { NAV_MENU } from 'const/localStorageKey';
import { Button } from 'antd';
import { LeftOutlined, QuestionCircleOutlined } from '@ant-design/icons';

const TheSidebar = ({ ...props }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { columns } = useSelector((state) => state.setupDialogStore);
  useEffect(() => {
    dispatch(excelDefaultData());
  }, [location, columns]);
  const show = useSelector((state) => state.themeOptionsStore.sidebarShow);
  const handleToggleSidebar = () => {
    dispatch({ type: 'set', sidebarShow: !show });
  };
  const handleLinkToUserManual = () => {
    window.open('https://hdsd.logsmaster.com.vn');
  };
  return (
    <>
    <CSidebar
      show={show}
      colorScheme="light"
      className="custom-sidebar"
      onShowChange={(val) => dispatch({ type: 'set', sidebarShow: val })}
    >
      <CSidebarNav>
        <CCreateElement
          items={JSON.parse(getLocalStorageItem(NAV_MENU.NAV_S)) || props.navigation}
          components={{
            CSidebarNavDivider,
            CSidebarNavDropdown,
            CSidebarNavItem,
            CSidebarNavTitle
          }}
        />

        <CSidebarNavDivider />
        {/* <CSidebarNavTitle>System Utilization</CSidebarNavTitle>
        <CNavItem className="px-3 d-compact-none c-d-minimized-none">
          <div className="text-uppercase mb-1"><small><b>CPU Usage</b></small></div>
          <CProgress size="xs" value={25} color="info" />
          <small className="text-muted">348 Processes. 1/4 Cores.</small>
        </CNavItem>
        <CNavItem className="px-3 d-compact-none c-d-minimized-none">
          <div className="text-uppercase mb-1"><small><b>Memory Usage</b></small></div>
          <CProgress size="xs" value={70} color="warning" />
          <small className="text-muted">11444GB/16384MB</small>
        </CNavItem>
        <CNavItem className="px-3 mb-3 d-compact-none c-d-minimized-none">
          <div className="text-uppercase mb-1"><small><b>SSD 1 Usage</b></small></div>
          <CProgress size="xs" value={95} color="danger" />
          <small className="text-muted">243GB/256GB</small>
        </CNavItem> */}
      </CSidebarNav>
      <div className="sidebar-toggle-fixed">
        <div className='sidebar-toggle-container'>
          <Button onClick={() => handleLinkToUserManual()} className='question-btn'>
            <QuestionCircleOutlined />
          </Button>
          <Button onClick={handleToggleSidebar} title="Đóng menu" className='question-btn'>
            <LeftOutlined/>
          </Button>
        </div>
      </div>
      {/* <CSidebarMinimizer className="c-d-md-down-none"/> */}
    </CSidebar>
    {!show && (
        <div className="sidebar-collapsed">
          <div className="sidebar-collapsed-bar"></div>
          <div 
            className="sidebar-toggle-collapsed"
            onClick={handleToggleSidebar}
            title="Mở menu"
          >
            <i className="fa fa-angle-right"></i>
          </div>
        </div>
      )}
    </>
  );
};

export default memo(TheSidebar);

import React, { useLayoutEffect, useRef, useState } from 'react';
import { connect, useDispatch } from 'react-redux';
import CIcon from '@coreui/icons-react';
import { CBadge, CHeader, CHeaderBrand, CHeaderNav, CHeaderNavItem, CHeaderNavLink, CToggler } from '@coreui/react';
import { setCloseUserManualModal, setOpenUserManualModal, toggleHeader } from 'actions';
import sygnet from 'assets/icons/logo-full.png';
import { caculatorTotalColumns, getModeSettings, isNullOrEmpty, mapValueToFieldReport } from 'commons/utils';
import { GROUP_SETTING_INFOS, LICENSE_EXPIRE_DATE } from 'const/common';
import moment from 'moment';

// routes config
import {
  TheHeaderDropdown
  // TheHeaderDropdownMssg,
  // TheHeaderDropdownNotif,
  // TheHeaderDropdownTasks
} from './index';
import { filterCont, filterCutOffDate } from './notificationUtils';
import UserManual from './UserManual';

const TheHeader = ({
  asideShow,
  darkMode,
  sidebarShow,
  minimize,
  works,
  transportationPlan,
  dataHasNotBillInfo,
  pritateState,
  userManuals,
  headerStore,
  toggleHeader,
  listPerPage,
  ...props
}) => {
  const dispatch = useDispatch();
  const listCountNotification = [
    { name: works?.length ?? 0 },
    { name: filterCont(transportationPlan?.data ?? [])?.length ?? 0 },
    { name: dataHasNotBillInfo?.length ?? 0 },
    { name: filterCutOffDate(pritateState?.input?.data ?? [])?.length ?? 0 },
    { name: listPerPage?.length ?? 0 }
  ];
  const notificationNumber = caculatorTotalColumns(listCountNotification, 'name');
  //   const toggleSidebar = () => {
  //     const val = [true, 'responsive'].includes(sidebarShow) ? false : 'responsive';
  //     dispatch({ type: 'set', sidebarShow: val });
  //   };

  const toggleSidebarMobile = () => {
    const val = [false, 'responsive'].includes(sidebarShow) ? true : 'responsive';
    dispatch({ type: 'set', sidebarShow: val });
  };

  //   const getFixedHeaderClass = (sidebarShow, minimize) => {
  //     return sidebarShow && minimize
  //       ? 'custom-header-fixed_showSideBar_minimize'
  //       : 'custom-header-fixed_disappearSideBar';
  //   };
  const logo = mapValueToFieldReport(props.dataItems, 'Report_Company_Url_Logo') || sygnet;
  const expiredDate = props[LICENSE_EXPIRE_DATE] ? moment(props[LICENSE_EXPIRE_DATE], 'DD/MM/YYYY') : null;
  const toDay = moment();
  const remainingDate = expiredDate ? expiredDate.diff(toDay, 'days') : null;

  const isRedirectLink = !isNullOrEmpty(userManuals) && userManuals.length === 1;

  const companyRef = useRef(null);
  const actionRef = useRef(null);
  const headerRef = useRef(null);
  const [widthNotifyBlock, setWidthNotifyBlock] = useState(0);

  const updateWidthNotify = () => {
    setTimeout(() => {
      const widthScreen = headerRef?.current?.clientWidth ?? 0;
      const companyRefWidth = companyRef?.current?.offsetWidth ?? 0;
      const actionRefWidth = actionRef?.current?.offsetWidth ?? 0;
      const widthForNotifyBlock = widthScreen - companyRefWidth - actionRefWidth - 50;
      setWidthNotifyBlock(widthForNotifyBlock === widthScreen - 50 ? 0 : widthForNotifyBlock);
    }, 0);
  };


  useLayoutEffect(() => {
    updateWidthNotify();

    const root = document.documentElement // :root

    if (headerStore.isOpen) {
      root.style.setProperty('--height-header', '0px')
    } else {
      root.style.setProperty('--height-header', '56px') // giá trị mặc định
    }
    window.addEventListener('resize', updateWidthNotify);
    return () => window.removeEventListener('resize', updateWidthNotify);
  }, [headerStore.isOpen]);

  const notifyOfServices = getModeSettings(
    props.dataItems,
    GROUP_SETTING_INFOS.Notify_Of_Services.GroupId,
    GROUP_SETTING_INFOS.Notify_Of_Services.Name
  );

  return (
    <>
      <CHeader
        innerRef={headerRef}
        withSubheader
        className={`${headerStore?.isOpen ? 'c-header-disable' : ''
          } custom-header-fixed_showSideBar_minimize flex-nowrap custom-header`}
      >
        <div className='custom-header-wrapper'>

          {/* <CToggler inHeader className="ml-md-3 d-lg-none" onClick={toggleSidebarMobile} /> */}
          {/* <CToggler inHeader className="ml-3 d-md-down-none" onClick={() => toggleHeader()} /> */}
          <div style={{display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center'}}>
            <i
              className="fa fa-bars icon_card d-lg-none"
              onClick={toggleSidebarMobile}
            ></i>
            {/* <CHeaderBrand className="mx-auto d-lg-none" to="/">
            <img src={car} height="48" alt="Logo" />
          </CHeaderBrand> */}
            <CHeaderBrand className="" to="/" style={{ margin: 0 }}>
              <img src={logo} height="40" alt="Logo" />
              {/* <CImg className="c-header-brand" src={sygnet} width={40} height={40} /> */}
            </CHeaderBrand>
          </div>
          {/* <CHeaderNav style={{ flex: 'inherit' }} className="d-md-down-none mr-2 " innerRef={companyRef}>
            <CHeaderNavItem className="px-3">
              <CHeaderNavLink to="/dashboard">
                <span
                  style={{
                    fontSize: 23,
                    fontWeight: 600,
                    color: '#20a8d8'
                  }}
                >
                  {props.companyName ? props.companyName.toUpperCase() : ''}
                </span>
              </CHeaderNavLink>
            </CHeaderNavItem>
          </CHeaderNav> */}

          <CHeaderNav
            className="d-md-down-none notify-of-services  "
            style={{
              flex: 'auto',
              // maxWidth: `${widthNotifyBlock}px`,
              // minWidth: `${(widthNotifyBlock * 90) / 100}px`,
              fontFamily: 'cursive'
            }}
          >
            {notifyOfServices ? (
              <marquee width="100%" behavior="scroll">
                <span style={{ color: '#FF3366', fontSize: 15 }}>{notifyOfServices}</span>
              </marquee>
            ) : null}
          </CHeaderNav>

          <CHeaderNav style={{ flex: 'inherit' }} className="pl-3 float-right " innerRef={actionRef}>
            <span
              style={{
                fontSize: 18,
                fontWeight: 600
              }}
              className="d-md-block d-none"
            >
              <span
                style={{
                  backgroundColor: '#ffcc00'
                }}
              >
                {remainingDate || remainingDate == 0
                  ? remainingDate < 0
                    ? `Phần mềm đã hết hạn`.toUpperCase()
                    : remainingDate <= 30
                      ? `Phần mềm còn ${remainingDate} ngày`.toUpperCase()
                      : null
                  : null}
              </span>
            </span>
            <CToggler
              inHeader
              className="d-md-down-none"
              onClick={() => dispatch({ type: 'set', asideShow: !asideShow })}
              title='Thông báo'
            >
              <CIcon className="mr-2" size="lg" name="cil-bell" />
              <div style={{ marginTop: -33, marginLeft: 10, position: 'absolute' }}>
                <CBadge color="danger">{notificationNumber}</CBadge>
              </div>
            </CToggler>
            {!isNullOrEmpty(userManuals) ? (
              isRedirectLink ? (
                // eslint-disable-next-line react/jsx-no-target-blank
                <a target="_blank" href={userManuals[0]?.Url} style={{ overflowX: 'visible', color: 'black' }}>
                  <CToggler inHeader className="d-md-down-none" style={{ marginTop: 8 }}>
                    <CIcon className="mr-2" size="2xl" name="cib-youtube" style={{ color: 'red' }} />
                  </CToggler>
                </a>
              ) : (
                <CToggler
                  inHeader
                  className="d-md-down-none"
                  onClick={() => props.setOpenUserManualModal()}
                  style={{ marginRight: '8px' }}
                >
                  <CIcon className="mr-2" size="2xl" name="cib-youtube" style={{ color: 'red' }} />
                </CToggler>
              )
            ) : null}

            <div className='divider-avatar'></div>
            <div style={{ flexShrink: 0 }}>
              <TheHeaderDropdown {...props} />
            </div>
          </CHeaderNav>
          {/* <CSubheader className="px-3 justify-content-between"> */}
          {/* <CBreadcrumbRouter className="border-0 c-subheader-nav m-0 px-0 px-md-3" routes={routes} />
          <div className="d-md-down-none mfe-2 c-subheader-nav"> */}
          {/* <CLink className="c-subheader-nav-link"href="#">
                <CIcon name="cil-speech" alt="Settings" />
              </CLink> */}
          {/* <CLink
                className="c-subheader-nav-link"
                aria-current="page"
                to="/dashboard"
              >
                <CIcon name="cil-graph" alt="Dashboard" />&nbsp;Dashboard
              </CLink>
              <CLink className="c-subheader-nav-link" href="#">
                <CIcon name="cil-settings" alt="Settings" />&nbsp;Settings
              </CLink> */}
          {/* </div> */}
          {/* </CSubheader> */}
          
        </div>
        <UserManual />
      </CHeader>
    </>
  );
};

function mapStateToProps(state) {
  return {
    asideShow: state.themeOptionsStore.asideShow,
    darkMode: state.themeOptionsStore.darkMode,
    sidebarShow: state.themeOptionsStore.sidebarShow,
    minimize: state.themeOptionsStore.minimize,
    works: state.notificationStore.works,
    transportationPlan: state.transportationPlanStore.transportationPlan,
    dataHasNotBillInfo: state.settlementFollowCustomerReducers.dataHasNotBillInfo,
    pritateState: state.orderManagementStore,
    userManuals: state.UserManualStore.userManuals,
    headerStore: state.headerStore,
    listPerPage: state.notificationStore.listPerPage,
    dataItems: state.settingInfoStore.dataItems
  };
}

export default connect(mapStateToProps, {
  setCloseUserManualModal,
  setOpenUserManualModal,
  toggleHeader
})(React.memo(TheHeader));

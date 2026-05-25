import React, { PureComponent } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { getSettingInfoByGroupId } from 'actions';
import { fetchSideBarNav } from 'actions/navAction';
import { getLocalStorageItem } from 'commons/localStorageUtils';
import { getLeftValue, isNullOrEmpty } from 'commons/utils';
import { SETTING_INFO_GROUPS_IDS, TIME_SHOW_ALERT_MESS } from 'const/common';
import { NAV_MENU } from 'const/localStorageKey';
import ClockCountDown from 'views/ClockCountDown';

import { TheAside, TheContent, TheFooter, TheHeader, TheSidebar } from './index';

import 'react-toastify/dist/ReactToastify.css';

class TheLayout extends PureComponent {
  componentDidMount() {
    this.handleFetchNavBar();
    this.handleFetchCompanyInfo();
  }

  componentWillReceiveProps(nextProps) {
    const hasReceiptedNewAuthUser =
      nextProps.authUser && (!this.props.authUser || nextProps.authUser !== this.props.authUser);
    if (hasReceiptedNewAuthUser) {
      this.handleFetchNavBar();
    }
  }

  handleFetchNavBar() {
    const navSaved = getLocalStorageItem(NAV_MENU.NAV_S);
    if (isNullOrEmpty(JSON.parse(navSaved))) {
      this.props
        .fetchSideBarNav()
        .then((res) => { })
        .catch((err) => {
          toast.error(this.props.navAlertMessage, {
            containerId: 'mainAppNotificationToast',
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  }

  handleFetchCompanyInfo() {
    if (isNullOrEmpty(this.props?.dataItems)) {
      this.props.getSettingInfoByGroupId(SETTING_INFO_GROUPS_IDS.COMPANY_INFO);
    }
  }

  render() {
    const { navigation, sidebarShow, minimize } = this.props;

    return (
      <div style={{display: 'flex', height: '100vh'}}>
        <ToastContainer
          enableMultiContainer={false}
          containerId={'mainAppNotificationToast'}
          position={toast.POSITION.TOP_CENTER}
        />
        <TheHeader {...this.props} />
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <TheSidebar navigation={navigation} headerStore={this.props.headerStore} />
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column',
            overflowX: 'hidden'
          }}>
            <TheAside {...this.props} />
            <div className="custom-content">
              <TheContent />
            </div>
            <TheFooter {...this.props}/>
          </div>
        </div>
        <ClockCountDown />
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    companyId: state.authStore.companyId,
    authUser: state.authStore.authUser,
    darkMode: state.darkMode,
    navigation: state.navStore.nav,
    navAlertMessage: state.navStore.alertMessage,
    companyName: state.authStore.companyName,
    sidebarShow: state.themeOptionsStore.sidebarShow,
    minimize: state.themeOptionsStore.minimize,
    licenseExpireDate: state.authStore.licenseExpireDate,
    headerStore: state.headerStore,
    dataItems: state.settingInfoStore.dataItems
  };
}

export default connect(mapStateToProps, { fetchSideBarNav, getSettingInfoByGroupId })(TheLayout);

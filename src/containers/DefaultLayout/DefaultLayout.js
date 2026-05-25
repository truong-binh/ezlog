import React, { Component, Suspense } from 'react';
import { connect } from 'react-redux';
import { Redirect, Route, Switch } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import { Container } from 'reactstrap';
import {
  AppAside,
  AppBreadcrumb,
  AppFooter,
  AppHeader,
  AppSidebar,
  AppSidebarFooter,
  AppSidebarForm,
  AppSidebarHeader,
  AppSidebarMinimizer,
  AppSidebarNav
} from '@coreui/react';
import { fetchSideBarNav } from 'actions/navAction';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
// sidebar nav config
// routes config
import routes from 'routes';

const DefaultAside = React.lazy(() => import('./DefaultAside'));
const DefaultFooter = React.lazy(() => import('./DefaultFooter'));
const DefaultHeader = React.lazy(() => import('./DefaultHeader'));

class DefaultLayout extends React.PureComponent {
  loading = () => (
    <div className="animated fadeIn pt-1 text-center">
      <div className="sk-spinner sk-spinner-pulse"></div>
    </div>
  );
  componentDidMount() {
    this.props
      .fetchSideBarNav()
      .then((res) => {})
      .catch((err) => {
        toast.error(this.props.navAlertMessage, {
          containerId: 'mainAppNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  componentWillReceiveProps(nextProps) {
    const hasReceiptedNewAuthUser =
      nextProps.authUser && (!this.props.authUser || nextProps.authUser !== this.props.authUser);
    if (hasReceiptedNewAuthUser) {
      this.props
        .fetchSideBarNav()
        .then((res) => {})
        .catch((err) => {
          toast.error(this.props.navAlertMessage, {
            containerId: 'mainAppNotificationToast',
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  }
  render() {
    const { location, history, match } = this.props;
    return (
      <div className="app">
        <ToastContainer
          enableMultiContainer={false}
          containerId={'mainAppNotificationToast'}
          position={toast.POSITION.TOP_CENTER}
        />
        <AppHeader fixed>
          <Suspense fallback={this.loading()}>
            <DefaultHeader {...this.props} />
          </Suspense>
        </AppHeader>
        <div className="app-body">
          <AppSidebar fixed display="lg">
            <AppSidebarHeader />
            <AppSidebarForm />
            <Suspense>
              <AppSidebarNav navConfig={this.props.navigation} {...{ location, history, match }} />
            </Suspense>
            <AppSidebarFooter />
            <AppSidebarMinimizer />
          </AppSidebar>
          <main className="main">
            <AppBreadcrumb appRoutes={routes} />
            <Container fluid>
              <Suspense fallback={this.loading()}>
                <Switch>
                  {routes.map((route, idx) => {
                    return route.component ? (
                      <Route
                        key={idx}
                        path={route.path}
                        exact={route.exact}
                        name={route.name}
                        render={(props) => <route.component {...props} />}
                      />
                    ) : null;
                  })}
                  <Redirect from="/" to="/dashboard" />
                </Switch>
              </Suspense>
            </Container>
          </main>
          <AppAside fixed>
            <Suspense fallback={this.loading()}>
              <DefaultAside />
            </Suspense>
          </AppAside>
        </div>
        <AppFooter>
          <Suspense fallback={this.loading()}>
            <DefaultFooter />
          </Suspense>
        </AppFooter>
      </div>
    );
  }
}
function mapStateToProps(state) {
  return {
    authUser: state.authStore.authUser,
    navigation: state.navStore.nav,
    navAlertMessage: state.navStore.alertMessage,
    companyName: state.authStore.companyName
  };
}

export default connect(mapStateToProps, { fetchSideBarNav })(DefaultLayout);

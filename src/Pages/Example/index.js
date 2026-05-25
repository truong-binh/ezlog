import React, { Fragment, Suspense } from 'react';
import { connect } from 'react-redux';
import { Redirect,Route, Switch } from 'react-router-dom';
import { CContainer, CFade } from '@coreui/react';
import classnames from 'classnames';
import { TheHeader, TheSidebar } from 'containers';

const ExampleDetail = React.lazy(() => import('./ExampleDetail'));
const loading = (
  <div className="pt-3 text-center">
    <div className="sk-spinner sk-spinner-pulse"></div>
  </div>
);

class Example extends React.Component {
  render() {
    const { darkMode, navigation } = this.props;
    const classes = classnames(
      'c-app c-default-layout',
      darkMode && 'c-dark-theme'
    )
    return (
      <div className={classes}>
      {/* <TheSidebar navigation={navigation} /> */}
      <div style={{width: '20%'}}></div>
      <div style={{width: '80%'}}>
      <div className="c-wrapper">
      <TheHeader {...{ ...this.props, companyName: 'Cong ty abc' }} />
      <div className="c-body">
        <main className="c-main">
          <CContainer fluid>
            <Suspense fallback={loading}>
              <Switch>
                <Route
                  path={'/example/detail'}
                  exact={true}
                  name={'ExampleDetail'}
                  render={(props) => (
                    <CFade>
                      <ExampleDetail {...props} />
                    </CFade>
                  )}
                />
                <Redirect to={'/example/detail'} />
              </Switch>
            </Suspense>
          </CContainer>
        </main>
      </div>
      </div>
      </div>
      </div>
    )
  }
}

function mapStateToProps(state) {
  return {
      authUser: state.authStore.authUser,
      darkMode: state.darkMode,
      navigation: state.navStore.nav,
      navAlertMessage: state.navStore.alertMessage,
      companyName: state.authStore.companyName
  }
}

export default connect(mapStateToProps, {  })(Example);
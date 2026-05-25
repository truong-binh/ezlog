import React from 'react';
import { connect } from 'react-redux';
import { TheFooter, TheHeader, TheSidebar } from 'containers';

// const ExampleDetail = React.lazy(() => import('./ExampleDetail'));
const ExampleDetail2 = React.lazy(() => import('./ExampleDetail2'));
// const loading = (
//   <div className="pt-3 text-center">
//     <div className="sk-spinner sk-spinner-pulse"></div>
//   </div>
// );

class Example extends React.Component {
  render() {
    return (
      <div className="row">
        <div className="col-2">
          <TheSidebar navigation={this.props.navigation} />
        </div>

        <div className="col-10">
          <TheHeader {...this.props} />
          <div style={{ marginTop: 75 }}>
            <ExampleDetail2 />
          </div>
          {/* <ExampleDetail /> */}
          <TheFooter />
        </div>
        <div></div>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    authUser: state.authStore.authUser,
    darkMode: state.darkMode,
    navigation: state.navStore.nav,
    navAlertMessage: state.navStore.alertMessage,
    companyName: state.authStore.companyName
  };
}

export default connect(mapStateToProps, {})(Example);

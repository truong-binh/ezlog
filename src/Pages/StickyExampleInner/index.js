import React from 'react';
import { connect } from 'react-redux';

const ExampleDetail = React.lazy(() => import('./ExampleDetail'));

class Example extends React.Component {
  render() {
    return (
      <div>
       <ExampleDetail {...this.props} />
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
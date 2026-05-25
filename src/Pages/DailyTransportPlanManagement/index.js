import React, { Component } from 'react';

import { DailyTransportPlanListContainer } from './containers';

class DailyTransportPlanManagement extends Component {
  render() {
    return <DailyTransportPlanListContainer {...this.props} />;
  }
}

export default DailyTransportPlanManagement;

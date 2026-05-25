import React, { Component, PureComponent } from 'react';
import { Card } from 'reactstrap';
import AppScheduler from 'views/Scheduler';

import { config } from './config';
import DemoDataCustomers from './dataCustomers';

class SchedulerGroupByCustomer extends PureComponent {
  constructor(props) {
    super(props);
  }
  render() {
    return (
      <React.Fragment>
        <Card>
          <AppScheduler config={config} valueScheduler={DemoDataCustomers} />
        </Card>
      </React.Fragment>
    );
  }
}

export default SchedulerGroupByCustomer;

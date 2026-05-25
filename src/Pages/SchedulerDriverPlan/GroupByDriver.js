import React from 'react';
import { Card } from 'reactstrap';
import _ from 'lodash';
import AppScheduler from 'views/Scheduler';

import { configSchedulerDriver } from './config';
import { groupEventResourceData, mapDataInputForSchedulerDriverPlan } from './utils';

class SchedulerGroupByDriver extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  onClickEventDriverPlan = (schedulerData, event) => {
    this.props.findTruckingItem(schedulerData, event);
  };

  shouldComponentUpdate(nextProps, nextState) {
    const isUpdateProps =
      !_.isEqual(nextProps.dataValue, this.props.dataValue) || !_.isEqual(nextProps.cars, this.props.cars);
    return isUpdateProps;
  }
  render() {
    const { dataValue, cars } = this.props;
    const dataConverted = mapDataInputForSchedulerDriverPlan(dataValue);
    const dataScheduler = groupEventResourceData(dataConverted, cars);
    return (
      <React.Fragment>
        <Card>
          <AppScheduler
            config={configSchedulerDriver}
            valueScheduler={dataScheduler}
            getDataScheduler={this.props.getDataScheduler}
            onClickEventDriverPlan={(schedulerData, event) => this.onClickEventDriverPlan(schedulerData, event)}
          />
        </Card>
      </React.Fragment>
    );
  }
}

export default SchedulerGroupByDriver;

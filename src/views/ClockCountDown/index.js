import React from 'react';
import ReactCountdownClock from 'react-countdown-clock';
import { connect } from 'react-redux';
import { SESSION_TIMEOUT_SEC } from 'const/common';

import { ClockContainer } from './styled_components';

class ClockCountDown extends React.PureComponent {
  constructor(props){
    super(props);
    this.state = {
      seconds: SESSION_TIMEOUT_SEC
    }
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.refreshTimeOut !== nextProps.refreshTimeOut) {
      let newSeconds = null;
      if (nextProps.refreshTimeOut === 0) {
        newSeconds = 0;
      }
      else if (this.state.seconds === SESSION_TIMEOUT_SEC) {
        newSeconds = SESSION_TIMEOUT_SEC + 0.000001;
      }
      else {
        newSeconds = SESSION_TIMEOUT_SEC;
      }
      this.setState({
        seconds: newSeconds
      });
    }
  }

  render() {
    return (
      <ClockContainer size={70}>
        <ReactCountdownClock seconds={this.state.seconds}
          color={this.props.color ? this.props.color: "#cc2672"} //#cc2672   #3839ed
          alpha={this.props.alpha ? this.props.alpha : 0.9}
          size={this.props.size ? this.props.size : 70}
          timeFormat='hms'
          // fontSize={30}
        //  onComplete={myCallback}
        />
      </ClockContainer>
    )
  }
}

function mapStateToProps(state) {
  return {
    refreshTimeOut: state.authStore.refreshTimeOut
  }
}

export default connect(mapStateToProps, {})(ClockCountDown);
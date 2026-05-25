import React, { Component } from 'react';
import PropTypes from 'prop-types';

class Description extends Component {
  render() {
    const { data } = this.props;
    return (
      <div className="wiki">
        <p>{data?.Content}</p>
      </div>
    );
  }
}

Description.propTypes = {
  workingHistory: PropTypes.object
};

export default Description;

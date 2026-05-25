import React, { Component } from 'react';
import PropTypes from 'prop-types';

class PropertyItem extends Component {
  render() {
    const { data } = this.props;
    return <li className="text-left">{data?.Content}</li>;
  }
}

PropertyItem.propTypes = {
  workingHistory: PropTypes.object
};

export default PropertyItem;

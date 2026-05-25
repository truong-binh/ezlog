import React, { Component } from 'react';
import PropTypes from 'prop-types';

import PropertyItem from './PropertyItem';

class PropertyItems extends Component {
  render() {
    const { data } = this.props;
    const workingHistoryDetails = data?.WorkingHistoryDetailInfos ?? [];
    return (
      <ul className="details">
        {workingHistoryDetails.map((item, index) => (
          <PropertyItem key={index} data={item} />
        ))}
      </ul>
    );
  }
}

PropertyItems.propTypes = {
  data: PropTypes.object
};

export default PropertyItems;

import React, { Component } from 'react';
import { getDateDistanceInHumanReadable } from 'commons/utils';
import PropTypes from 'prop-types';

class Title extends Component {
  render() {
    const { data } = this.props;
    return (
      <h4 className="note-header">
        Cập nhật bởi{' '}
        <a className="user active" href="#!">
          {data.CreatedBy}
        </a>{' '}
        <a title="01/14/2021 05:12 PM" href="#!">
          {getDateDistanceInHumanReadable(data?.CreatedDate)}
        </a>{' '}
        trước
        <span id="journal-2669-private_notes" className=""></span>
      </h4>
    );
  }
}

Title.propTypes = {
  workingHistory: PropTypes.object
};

export default Title;

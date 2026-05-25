import React, { Component } from 'react';
import PropTypes from 'prop-types';

const propTypes = {
  children: PropTypes.node
};

const defaultProps = {};

class DefaultFooter extends React.PureComponent {
  render() {
    // eslint-disable-next-line
    const { children, ...attributes } = this.props;

    return (
      <React.Fragment>
        <span>
          <a href="http://www.techlogs.com.vn/">Logistics</a> &copy; 2020 creativeLabs.
        </span>
        <span className="ml-auto">
          Powered by <a href="http://www.techlogs.com.vn/">LOGSMASTER soft</a>
        </span>
      </React.Fragment>
    );
  }
}

DefaultFooter.propTypes = propTypes;
DefaultFooter.defaultProps = defaultProps;

export default DefaultFooter;

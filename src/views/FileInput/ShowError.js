import React from 'react';
import { MdInfoOutline } from 'react-icons/md';
import PropTypes from 'prop-types';

const ShowError = ({ error, touched }) =>
  touched && error ? (
    <div className="error">
      <MdInfoOutline style={{ position: 'relative', top: -2, marginRight: 2 }} />
      {error}
    </div>
  ) : null;

ShowError.propTypes = {
  error: PropTypes.string,
  touched: PropTypes.bool
};

export default React.memo(ShowError);

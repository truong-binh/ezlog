import React from 'react';
import { MdCloudUpload } from 'react-icons/md';
import PropTypes from 'prop-types';

const Placeholder = ({ getInputProps, getRootProps, error, touched }) => (
  <div {...getRootProps()} className={`placeholder-preview ${error && touched ? 'has-error' : ''}`}>
    <input {...getInputProps()} />
    <MdCloudUpload style={{ fontSize: 100, paddingTop: 85 }} />
    <p>Click hoặc kéo thả file vào đây để tải lên</p>
  </div>
);

Placeholder.propTypes = {
  error: PropTypes.string,
  getInputProps: PropTypes.func.isRequired,
  getRootProps: PropTypes.func.isRequired,
  touched: PropTypes.bool
};

export default React.memo(Placeholder);

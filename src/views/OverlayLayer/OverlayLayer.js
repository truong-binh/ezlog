import React, { PureComponent } from 'react';
// import loading from "../../assets/img/loading.gif";
import { SyncLoader } from 'react-spinners';
import PropTypes from 'prop-types';

import './style.css';

const propTypes = {
  children: PropTypes.node,
  color: PropTypes.string,
  opacity: PropTypes.number
};

const defaultProps = {
  children: null,
  color: 'white'
  // opacity: 30
};
// id = "inner-content";
class OverlayLayer extends PureComponent {
  render() {
    const { opacity } = this.props;
    return (
      <div id="" style={{ opacity }}>
        {/*<div id="children">{children}</div>*/}

        <div className="row justify-content-center">
          {/* <img src={loading} alt="" style={{ width: "100px", height: "100px" }} /> */}
          <SyncLoader color={'#00BFFF'} size={10} />
        </div>
      </div>
    );
  }
}

OverlayLayer.propTypes = propTypes;
OverlayLayer.defaultProps = defaultProps;

export default OverlayLayer;

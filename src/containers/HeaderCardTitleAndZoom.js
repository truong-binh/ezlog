import React from 'react';
import { connect } from 'react-redux';
import { toggleHeader } from 'actions/headerAction';
import { titleSpan } from 'const/styleConstant';

function HeaderCardTitleAndZoom(props) {
  return (
    <React.Fragment>
      <span>
        <span className={titleSpan}> {props.title}</span>
      </span>
    </React.Fragment>
  );
}
function mapStateToProps(state) {
  return {
    headerStore: state.headerStore
  };
}

export default connect(mapStateToProps, {
  toggleHeader
})(React.memo(HeaderCardTitleAndZoom));

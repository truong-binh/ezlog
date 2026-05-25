import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import { fetchUserManuals } from 'actions';

export const ContentComponentWrapped = (props) => {
  useEffect(() => {
    props.fetchUserManuals(props?.route?.screenName ?? '');
  }, [props.route.screenName]);
  return (
    <>
      <props.component {...props} />
    </>
  );
};

const mapStateToProps = (state) => ({
  isOpen: state.headerStore.isOpen
});

const mapDispatchToProps = {
  fetchUserManuals
};

export default connect(mapStateToProps, mapDispatchToProps)(React.memo(ContentComponentWrapped));

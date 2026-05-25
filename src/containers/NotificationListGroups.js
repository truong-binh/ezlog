import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { CListGroup } from '@coreui/react';
import PropTypes from 'prop-types';

import NotificationGroup from './NotificationGroup';

const NotificationListGroups = ({ notificationGroups, ...props }) => {
  return (
    <CListGroup accent style={{ overflow: 'auto' }}>
      {notificationGroups.map((notificationGroup, index) => {
        return (
          <Fragment key={index}>
            <NotificationGroup {...props} notificationGroup={notificationGroup} />
            {/* {index < notificationGroups.length - 1 && <hr />} */}
          </Fragment>
        );
      })}
    </CListGroup>
  );
};

NotificationListGroups.propTypes = {
  notificationGroups: PropTypes.arrayOf(
    PropTypes.shape({
      // name: PropTypes.string,
      notifications: PropTypes.arrayOf(
        PropTypes.shape({
          message: PropTypes.string,
          createdDate: PropTypes.string,
          imgSrc: PropTypes.string
        })
      )
    })
  )
};

function mapStateToProps(state) {
  return {};
}

export default connect(mapStateToProps)(React.memo(NotificationListGroups));

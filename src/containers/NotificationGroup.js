import React from 'react';
import { CListGroupItem } from '@coreui/react';
import PropTypes from 'prop-types';

import Notification from './Notification';

const NotificationGroup = ({ notificationGroup: { name, notifications }, ...props }) => {
  return (
    <>
      <CListGroupItem
        accent="secondary"
        className="bg-light text-center font-weight-bold text-muted text-uppercase c-small"
      >
        {name}
      </CListGroupItem>
      {notifications.map((notification, index) => (
        <Notification key={index} {...props} notification={notification} />
      ))}
    </>
  );
};

NotificationGroup.propTypes = {
  name: PropTypes.string,
  notifications: PropTypes.arrayOf(
    PropTypes.shape({
      message: PropTypes.string,
      createdBy: PropTypes.string
    })
  )
};

export default React.memo(NotificationGroup);

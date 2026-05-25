import React from 'react';
import { CBadge } from '@coreui/react';

const WarningBadge = ({ ...props }) => {
  return (
    <h5 style={props?.style}>
      <CBadge {...props} color={props.color ?? 'warning'} className="mfs-auto rounded-pill custom-c-badge">
        {props.label}
      </CBadge>
    </h5>
  );
};

export default React.memo(WarningBadge);

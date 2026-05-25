import React, { Component } from 'react';

import { CustomerPermissionTypeListContainer } from './containers';

class CustomerPermissionTypeManagement extends Component {
  render() {
    return <CustomerPermissionTypeListContainer {...this.props} />;
  }
}

export default CustomerPermissionTypeManagement;

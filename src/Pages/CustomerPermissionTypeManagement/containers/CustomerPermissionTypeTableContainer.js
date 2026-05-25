// import libarary
import React, { Component } from 'react';
import { connect } from 'react-redux';
// import components
import { CustomerPermissionTypeTable } from 'Pages/CustomerPermissionTypeManagement/components';
import PropTypes from 'prop-types';

class CustomerPermissionTypeTableContainer extends Component {
  mapCustomerPermissionTypes(customerPermissionTypes, pagination) {
    const mappedCustomerPermissionTypes = this.props.mapCustomerPermissionTypes(customerPermissionTypes, pagination);
    return mappedCustomerPermissionTypes;
  }

  mapPagination(pagination) {
    const { handleOnChangePage, loading } = this.props;
    return {
      customizable: loading || pagination.totalPage <= 1,
      onChange: handleOnChangePage,
      total: pagination.totalRecord,
      current: pagination.pageNo,
      pageSize: pagination.pageSize
    };
  }

  render() {
    const { customerPermissionTypes, pagination, listLoading, deleteLoading, displayColumns } = this.props;
    const mappedCustomerPermissionTypes = this.mapCustomerPermissionTypes(customerPermissionTypes, pagination);
    const mappedPagination = this.mapPagination(pagination);

    return (
      <CustomerPermissionTypeTable
        displayColumns={displayColumns}
        customerPermissionTypes={mappedCustomerPermissionTypes}
        pagination={mappedPagination}
        loading={listLoading || deleteLoading}
        handleOnChangePage={this.handleOnChangePage}
        filterBy={{
          Name: 'input',
          SysGroups: 'input'
        }}
      />
    );
  }
}

CustomerPermissionTypeTableContainer.propTypes = {
  handleOnChangePage: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  mapCustomerPermissionTypes: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.customerPermissionTypeStore,
    ...state.setupDialogStore
  };
}

export default connect(mapStateToProps)(CustomerPermissionTypeTableContainer);

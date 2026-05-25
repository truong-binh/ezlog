// import library
import React, { Component,Fragment } from 'react';
import { Button } from 'reactstrap';
import PropTypes from 'prop-types';
// import custom components
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';
import { EditOutlined } from '@ant-design/icons';

class CustomerPermissionTypeTableRowButton extends Component {
  onClickOpenEditModal = (data) => {
    return this.props.onClickOpenEditModal(data);
  };

  onClickDelete = (data) => {
    this.props.onClickDelete(data);
  };

  render() {
    const { data } = this.props;
    return (
      <Fragment>
        <div className='action-btn'>
          <Button className="button-action" onClick={() => this.onClickOpenEditModal(data)}>
            <EditOutlined/>
          </Button>

          <DeletePopConfirm
            onOk={() => this.onClickDelete(data)}
            onCancel={() => {}}
            confirmTitle={'Thông báo'}
            okText={'Xóa'}
            cancelText={'Hủy'}
            okIcon={'fa fa-check'}
            cancelIcon={'fa fa-times'}
            className="button-action"
          />
        </div>
      </Fragment>
    );
  }
}

CustomerPermissionTypeTableRowButton.propTypes = {
  data: PropTypes.object,
  onClickOpenEditModal: PropTypes.func,
  onClickDelete: PropTypes.func
};

export default CustomerPermissionTypeTableRowButton;

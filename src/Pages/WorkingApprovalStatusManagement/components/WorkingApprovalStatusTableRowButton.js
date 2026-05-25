// import library
import React, { Component,Fragment } from 'react';
import { Button } from 'reactstrap';
import PropTypes from 'prop-types';
// import custom components
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';

class WorkingApprovalStatusTableRowButton extends Component {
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
        <Button className="button-action mr-1" onClick={() => this.onClickOpenEditModal(data)} color="warning">
          <i className="fa fa-edit" aria-hidden="true"></i>{' '}
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(data)}
          onCancel={() => {}}
          button={{
            color: 'danger'
          }}
          confirmTitle={'Thông báo'}
          okText={'Xóa'}
          cancelText={'Hủy'}
          okIcon={'fa fa-check'}
          cancelIcon={'fa fa-times'}
          className="button-action"
        />
      </Fragment>
    );
  }
}

WorkingApprovalStatusTableRowButton.propTypes = {
  data: PropTypes.object,
  onClickOpenEditModal: PropTypes.func,
  onClickDelete: PropTypes.func
};

export default WorkingApprovalStatusTableRowButton;

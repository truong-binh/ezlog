// import library
import React, { Component,Fragment } from 'react';
import { Button } from 'reactstrap';
import PropTypes from 'prop-types';
// import custom components
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';
// import { WAITING_FOR_APPROVED_STATUS_ID } from '../../Repair/ImportAccessoryManagement/form/approved';
// import { toast } from 'react-toastify';

class AprrovalTableRowButton extends Component {
  onClickOpenEditModal = (data, type) => {
    return this.props.onClickOpenEditModal(data, type);
  };

  onClickDelete = (data) => {
    this.props.onClickDelete(data);
  };

  render() {
    const { data } = this.props;
    return (
      <Fragment>
        <Button className="button-action mr-1" onClick={() => this.onClickOpenEditModal(data, 'detail')} color="primary">
          <i className="fa fa-info-circle" aria-hidden="true"></i>{' '}
        </Button>
        <Button className="button-action mr-1" onClick={() => this.onClickOpenEditModal(data, 'edit')} color="warning">
          <i className="fa fa-edit" aria-hidden="true"></i>{' '}
        </Button>
        {/* {
          data.ApprovedStatusId < WAITING_FOR_APPROVED_STATUS_ID && ( */}
            <DeletePopConfirm
              onOk={() => this.onClickDelete(data)}
              onCancel={() => { }}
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
          {/* )
        } */}
      </Fragment>
    );
  }
}

AprrovalTableRowButton.propTypes = {
  data: PropTypes.object,
  onClickOpenEditModal: PropTypes.func,
  onClickDelete: PropTypes.func
};

export default AprrovalTableRowButton;

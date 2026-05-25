// import library
import React, { Component, Fragment } from 'react';
import { Button } from 'reactstrap';
import {
  APPROVED_STATUS_QUOTATION,
  LIST_ENABLE_PURCHASING,
  LIST_PERMISSION_PURCHASING
} from 'Pages/Repair/QuotationDetailManagement/utils/constant';
import PropTypes from 'prop-types';
// import custom components
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';

class QuotationDetailTableRowButton extends Component {
  onClickOpenEditModal = (data) => {
    return this.props.onClickOpenEditModal(data);
  };

  onClickOpenHistoryModal = (data) => {
    return this.props.onClickOpenHistoryModal(data);
  };

  onClickOpenApprovalModal = (data) => {
    return this.props.onClickOpenApprovalModal(data);
  };

  onClickDelete = (data) => {
    this.props.onClickDelete(data);
  };

  render() {
    const { data, UserPosition, quotationRequest, workGroups } = this.props;
    const statusDetail = data?.ListSparePartComparisons?.map((item) => item.ApprovalStatusId);
    const status = quotationRequest?.QuotationStatus;
    const ApprovalStatusId = data.ApprovalStatusId;

    let permission = false;
    let enable = LIST_ENABLE_PURCHASING.map((item) => item.Id).includes(ApprovalStatusId);
    workGroups.forEach((item) => {
      LIST_PERMISSION_PURCHASING.forEach((permissionId) => {
        if (item.Id === permissionId) {
          permission = true;
        }
      });
    });
    // const isComplete = status === COMPLETE_STATUS_ID;
    const haveElementApproved = statusDetail.includes(APPROVED_STATUS_QUOTATION);
    return (
      <Fragment>
        <>
          <Button
            className="button-action mr-1"
            disabled={permission && enable ? false : enable ? true : false}
            onClick={() => this.onClickOpenEditModal(data)}
            color="warning"
          >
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
            className="button-action mr-1"
            disabled={haveElementApproved}
          />
          {UserPosition?.isGeneralDirector ? (
            <Button color="info" className="button-action mr-1" onClick={() => this.onClickOpenApprovalModal(data)}>
              <i className="fas fa-file-invoice"></i>
            </Button>
          ) : null}
          <Button color="secondary" className="button-action mr-1" onClick={() => this.onClickOpenHistoryModal(data)}>
            {/* <i className="fas fa-file-invoice"></i> */}LS
          </Button>
        </>
      </Fragment>
    );
  }
}

QuotationDetailTableRowButton.propTypes = {
  data: PropTypes.object,
  onClickOpenEditModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  onClickOpenApprovalModal: PropTypes.func,
  type: PropTypes.string
};

export default QuotationDetailTableRowButton;

// import library
import React, { Component, Fragment, PureComponent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'reactstrap';
import { PURCHASE_TAB, QUOTATION_TAB } from 'Pages/Repair/PurchasingAndQuotation/containers/QuotationListContainer';
import PropTypes from 'prop-types';
// import custom components
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';

export const PROCESSING_STATUS_IDS = [40, 42, 43, 44, 45, 62, 61];
export const DISABLE_DELETE_STATUS_IDS = [44, 61, 62, 41, 42, 39, 40];

class QuotationTableRowButton extends PureComponent {
  onClickOpenEditModal = (data, type) => {
    return this.props.onClickOpenEditModal(data, type);
  };

  onClickDelete = (data) => {
    this.props.onClickDelete(data);
  };

  onClickComplete = (data) => {
    this.props.onClickComplete(data);
  };

  render() {
    const { data, type, UserPosition } = this.props;
    const url = `/repair/purchasing-and-quotation-management/quotation-detail/${data.Id}`;
    const isRenderDetail =
      this.props.activeTab === QUOTATION_TAB &&
      PROCESSING_STATUS_IDS.includes(data.StatusInfo?.Id) &&
      (UserPosition?.isQuotationEmployee || UserPosition?.isGeneralDirector);

    // const isRenderLock =
    //   data.StatusInfo?.Id === QUOTATING && (UserPosition?.isQuotationEmployee || UserPosition?.isGeneralDirector);
    const isRenderDelete =
      (DISABLE_DELETE_STATUS_IDS.includes(data.StatusInfo?.Id) &&
        (UserPosition?.isQuotationEmployee || UserPosition?.isGeneralDirector)) ||
      this.props.activeTab === PURCHASE_TAB;
    const isRenderApproval = UserPosition?.isGeneralDirector && this.props.activeTab === QUOTATION_TAB;
    return (
      <Fragment>
        {isRenderDetail ? (
          <Link to={url}>
            <Button className="button-action mr-1" color="primary">
              <i className="fa fa-info-circle" aria-hidden="true"></i>{' '}
            </Button>
          </Link>
        ) : null}

        <Button className="button-action mr-1" onClick={() => this.onClickOpenEditModal(data)} color="warning">
          <i className="fa fa-edit" aria-hidden="true"></i>{' '}
        </Button>

        {/* {isRenderLock ? (
          <Button className="button-action mr-1" onClick={() => this.onClickComplete(data)} color="info">
            <i class="fas fa-lock"></i>{' '}
          </Button>
        ) : null} */}
        {/* báo giá: không đang trong quá trình thực hiện yêu cầu và ng đăng nhập phải có vị trí là báo giá hoăcj là giám đốc thì đc xóa*/}
        {/* thu mua : hiển thị */}
        {isRenderDelete ? (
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
          />
        ) : null}
        {/* chỉ giảm đốc được phê duyệt */}
        {isRenderApproval ? (
          <Button
            color="info"
            className="button-action mr-1 text-center"
            onClick={() => {
              this.onClickOpenEditModal(data, type);
            }}
          >
            <i className="fas fa-file-invoice"></i>
          </Button>
        ) : null}

        {/* </>
        )} */}
      </Fragment>
    );
  }
}

QuotationTableRowButton.propTypes = {
  data: PropTypes.object,
  onClickOpenEditModal: PropTypes.func,
  onClickDelete: PropTypes.func,
  activeTab: PropTypes.number
};

export default QuotationTableRowButton;

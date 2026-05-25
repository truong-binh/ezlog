// import library
import React, { Component, Fragment } from 'react';
import { Button } from 'reactstrap';
import { HISTORY_TYPE } from 'Pages/History/const';
import PropTypes from 'prop-types';
// import custom components
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';
import { EditOutlined, HistoryOutlined } from '@ant-design/icons';


class DailyTransportPlanTableRowButton extends Component {
  onClickOpenEditModal = (data) => {
    return this.props.onClickOpenEditModal(data);
  };

  onClickDelete = (data) => {
    this.props.onClickDelete(data);
  };

  openTabHistory(data) {
    const DriverPlanCode = data?.Consignment?.ConsignmentCode.replaceAll('/', '|');
    window.open(`/history/${HISTORY_TYPE.DAILY_TRANSPORT_PLAN_MANAGEMENT}/${data?.Id}/${DriverPlanCode}`);
  }

  render() {
    const { data } = this.props;
    const isDisabled = data.IsCloseTruckingFee;
    return (
      <Fragment>
        <div className='action-btn'>
          <Button
          className="button-action"
          onClick={() => this.onClickOpenEditModal(data, 'update')}
          disabled={isDisabled}
        >
          <EditOutlined/>
        </Button>
        <Button onClick={() => this.openTabHistory(data)} className="button-action">
          <HistoryOutlined/>
        </Button>

        <DeletePopConfirm
          disabled={isDisabled}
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

DailyTransportPlanTableRowButton.propTypes = {
  data: PropTypes.object,
  onClickOpenEditModal: PropTypes.func,
  onClickDelete: PropTypes.func
};

export default DailyTransportPlanTableRowButton;

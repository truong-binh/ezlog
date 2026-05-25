import React, { Component, PureComponent } from 'react';
import { connect } from 'react-redux';
import { Card, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { toastError, toastInfo } from 'views/renderToast';
import AppScheduler from 'views/Scheduler';

import { configSchedulerByConsignment } from './config';
import GroupByConsignmentForm from './form/GroupByConsignmentForm';
import { groupEventResourceDataByConsignments, mapDataInputForSchedulerDriverPlan } from './utils';

class SchedulerGroupByConsignmentCode extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      isOpenFormModal: false,
      modalData: ''
    };
  }

  shouldComponentUpdate(nextProps, nextState) {
    const columnsWasChanged = ['dataValue', 'consignments'].some((field) => this.props[field] !== nextProps[field]);
    const stateChanged = this.state.isOpenFormModal !== nextState.isOpenFormModal;
    return columnsWasChanged || stateChanged;
  }

  onClickEventDriverPlan = (schedulerData, event) => {
    this.props.findTruckingItem(schedulerData, event);
  };

  onClickCloseFormModal = () => {
    this.setState({ isOpenFormModal: !this.state.isOpenFormModal });
  };

  onClickOpenFormModal = (data, event) => {
    this.setState({
      isOpenFormModal: true,
      modalData: event
    });
  };

  onSubmitDailyPlan = (payload) => {
    this.props.onSubmitDailyPlan(payload);
    this.onClickCloseFormModal();
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, 'DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST');
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, 'DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST');
  };

  renderFormModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isOpenFormModal}
                toggle={() => this.onClickCloseFormModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseFormModal()}>Sửa số xe đã điều</ModalHeader>
                <ModalBody>
                  <GroupByConsignmentForm
                    onCloseModal={this.onClickCloseFormModal}
                    onHandleSubmit={this.onSubmitDailyPlan}
                    modalData={this.state.modalData}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  render() {
    const { dataValue, consignments } = this.props;
    const dataConverted = mapDataInputForSchedulerDriverPlan(dataValue);
    const dataScheduler = groupEventResourceDataByConsignments(dataConverted, consignments);
    return (
      <React.Fragment>
        <Card>
          <AppScheduler
            viewType={2}
            config={configSchedulerByConsignment}
            valueScheduler={dataScheduler}
            onClickEventDriverPlan={this.onClickOpenFormModal}
            isHovered={true}
          />
        </Card>
        {this.renderFormModal()}
      </React.Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    ...state.dailyTransportPlanStore,
    settingDialogAlertMessage: state.setupDialogStore.alertMessage
  };
}

export default connect(mapStateToProps)(SchedulerGroupByConsignmentCode);

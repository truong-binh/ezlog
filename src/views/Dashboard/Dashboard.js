import React, { Component } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'reactstrap';
import { fetchWarningCars, getLatestConsignmentAndTrucking } from 'actions/dashboardAction';
import { toggleHeader } from 'actions/headerAction';
import { registerTopicFirebase } from 'commons/notificationConfigUtils';
import { decodeJwt } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import moment from 'moment';

import Chart from './ConsignmentDriverPlanInfoChart';
import RepairWarningCarTable from './RepairWarningCarTable';
import {
  WidgetCircle,
  WidgetDescription,
  WidgetIconWrapperBg,
  WidgetNumber,
  WidgetSubheading
} from './styled_components';
import WarningCarTable from './WarningCarTable';

import 'react-toastify/dist/ReactToastify.css';
import './styles.scss';

class Dashboard extends Component {
  constructor(props) {
    super(props);
    props.headerStore.isOpen = false;
    this.state = {
      warningCarActiveTab: 0,
      toastId: null
    };
  }

  registerTopicForNotification = () => {
    const accessToken = localStorage.getItem('access_token');
    if (!accessToken) return;
    const decodeTokenInfo = decodeJwt(accessToken);
    const { groups = '', id, companyName } = decodeTokenInfo;
    const payload = {
      topic: id,
      group: groups.split(','),
      company: companyName
    };
    registerTopicFirebase(payload);
  };

  componentDidMount() {
    Promise.all([this.props.getLatestConsignmentAndTrucking()]).catch((err) => {
      this.showToastError();
    });
    this.registerTopicForNotification();
  }

  showToastError = () => {
    toast.dismiss(this.state.toastId);
    const toastId = toast.error(this.props.alertMessage, {
      containerId: 'dashboardToastId',
      autoClose: TIME_SHOW_ALERT_MESS
    });
    this.setState({ toastId: toastId });
  };

  getLatestCount(field) {
    const datasets = this.props.latestConsignmentTruckingDatasets;
    if (!datasets || datasets.length === 0) return '';
    const lastData = datasets[datasets.length - 1];
    const consignmentCount = lastData[field];
    return consignmentCount;
  }

  getChangePercent(field) {
    const datasets = this.props.latestConsignmentTruckingDatasets;
    if (!datasets || datasets.length === 0) return `0%`;
    const lastData = datasets[datasets.length - 1];
    const lastConsignmentCount = lastData[field];
    let changePercent = `${lastConsignmentCount >= 0 ? `+` : ''}${lastConsignmentCount}`;
    if (datasets.length > 1) {
      const previousDayConsignmentCount = datasets[datasets.length - 2][field];

      if (previousDayConsignmentCount) {
        changePercent = ((lastConsignmentCount - previousDayConsignmentCount) / previousDayConsignmentCount) * 100;
        changePercent = parseInt(changePercent * 100) / 100;
        changePercent = `${changePercent >= 0 ? `+` : ''}${changePercent}%`;
      }
    }
    return changePercent;
  }

  renderConsignmentSummaryInfo() {
    return (
      <Row>
        <Col>
          <Card className="text-white bg-primary text-center animate__animated animate__fadeInLeft">
            {/* <WidgetContainer> */}
            <CardBody className="pb-0">
              <WidgetCircle>
                {/* <i className="icon-settings"></i> */}
                <WidgetIconWrapperBg opacity={1} />
                <i className="lnr lnr-gift text-white"></i>
              </WidgetCircle>
              <WidgetNumber>{this.getLatestCount('NewConsignmentCnt')}</WidgetNumber>
              <WidgetSubheading>Số lô hàng trong ngày {moment().format('DD/MM/YYYY')}</WidgetSubheading>
              <WidgetDescription>
                <span className="text-white">
                  <span style={{ color: '#BEE7CC', fontWeight: 500 }}>
                    {this.getChangePercent('NewConsignmentCnt')} lô
                  </span>{' '}
                  so với hôm qua
                </span>
              </WidgetDescription>
            </CardBody>
          </Card>
          {/* </WidgetContainer> */}
        </Col>
      </Row>
    );
  }

  renderDriverPlanSummaryInfo() {
    return (
      <Row>
        <Col>
          <Card className="text-white bg-success text-center animate__animated animate__fadeInLeft">
            <CardBody className="pb-0">
              <WidgetCircle>
                {/* <i className="icon-settings"></i> */}
                <WidgetIconWrapperBg opacity={10} />
                <i className="lnr lnr-bus text-success"></i>
              </WidgetCircle>
              <WidgetNumber>{this.getLatestCount('NewTruckingCnt')}</WidgetNumber>
              <WidgetSubheading>Số lệnh điều trong ngày {moment().format('DD/MM/YYYY')}</WidgetSubheading>
              <WidgetDescription>
                <span className="text-white">
                  <span style={{ color: '#BEE7CC', fontWeight: 500 }}>
                    {this.getChangePercent('NewTruckingCnt')} chuyến
                  </span>{' '}
                  so với hôm qua
                </span>
              </WidgetDescription>
            </CardBody>
          </Card>
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div>
        <ToastContainer containerId={'dashboardToastId'} position={toast.POSITION.TOP_CENTER} limit={1} />
        <Card>
          <CardBody>
            <Row>
              <Col xs="12" sm="12" lg="3">
                {this.renderConsignmentSummaryInfo()}
                {this.renderDriverPlanSummaryInfo()}
              </Col>
              <Col xs="12" sm="12" lg="9">
                <Card className=" animate__animated animate__fadeInRight">
                  <CardHeader>
                    <CardTitle className="mt-3 text-center font-size-lg text-capitalize font-weight-normal">
                      SỐ LƯỢNG LÔ HÀNG VÀ ĐIỀU XE
                    </CardTitle>
                  </CardHeader>
                  <CardBody>
                    <Chart datasets={this.props.latestConsignmentTruckingDatasets} />
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </CardBody>
        </Card>

        <Row>
          <Col xs="12" sm="12" lg="6">
            <WarningCarTable showToastError={this.showToastError} />
          </Col>
          <Col xs="12" sm="12" lg="6">
            <RepairWarningCarTable showToastError={this.showToastError} />
          </Col>
        </Row>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    latestConsignmentTruckingDatasets: state.dashboardStore.latestConsignmentTruckingDatasets,
    alertMessage: state.dashboardStore.alertMessage,
    headerStore: state.headerStore
  };
}

export default connect(mapStateToProps, {
  getLatestConsignmentAndTrucking,
  fetchWarningCars,
  toggleHeader
})(Dashboard);

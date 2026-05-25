import React, { Component } from 'react';
import { DateRangePicker } from 'react-dates';
import { connect } from 'react-redux';
import { toast } from 'react-toastify';
import { Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { fetchImageEmail, sendEmail, setCloseEmailModal, setImagesEmail, setOpenEmailModal } from 'actions';
import _ from 'lodash';
import moment from 'moment';
import EmailForm from 'views/EmailForm';

import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import 'Pages/Report/ReceiptManagement/react_dates_overrides.css';

const PageSize = 9;
class EmailReceipt extends Component {
  constructor(props) {
    super(props);
    this.state = {
      startDate: moment(),
      endDate: moment(),
      images: []
    };
  }
  componentWillReceiveProps(nextProps) {
    if (
      this.props.isOpenEmailFormModal !== nextProps.isOpenEmailFormModal &&
      nextProps.isOpenEmailFormModal &&
      this.props.selectedDriverPLan &&
      this.props.selectedDriverPLan.length
    ) {
      let listImage = [];
      this.props.selectedDriverPLan.forEach((item) => {
        const dataImages = item.EquipmentInterchangeReceipt ? item.EquipmentInterchangeReceipt.split(',') : [];
        listImage = [...listImage, ...dataImages];
      });
      const listDataImage = listImage.map((item) => {
        const ImageUrl = item;
        const pathArr = item.split('\\');
        const Name = pathArr[pathArr.length - 1];
        return {
          ImageUrl,
          Name
        };
      });

      const images = _.chunk(listDataImage, PageSize);
      this.setState({ images, totalRecord: listDataImage.length });
      const payload = {
        data: images[0] || [],
        pagination: {
          PageSize,
          totalPage: images.length,
          totalRecord: listDataImage.length
        }
      };
      this.props.setImagesEmail(payload);
    }
  }

  onHandleDateImageChange = (startDate, endDate) => {
    this.setState({
      startDate,
      endDate
    });
    const startDateFormat = startDate ? moment(startDate).format('YYYY-MM-DD') : '';
    const endDateFormat = endDate ? moment(endDate).format('YYYY-MM-DD') : '';
    const url = `/Consignment/getAllResourceByDate?fromDate=${startDateFormat}&toDate=${endDateFormat}&page=1&pagesize=9`;
    this.props.fetchImageEmail(url);
  };

  onChangePageImage = (page) => {
    const { startDate, endDate } = this.state;
    const startDateFormat = startDate ? moment(startDate).format('YYYY-MM-DD') : '';
    const endDateFormat = endDate ? moment(endDate).format('YYYY-MM-DD') : '';
    const url = `/Consignment/getAllResourceByDate?fromDate=${startDateFormat}&toDate=${endDateFormat}&page=${page}&pagesize=9`;
    this.props.fetchImageEmail(url);
  };

  renderCustomeHeaderImageGrid = () => {
    return (
      <div style={{ paddingBottom: 20 }}>
        <DateRangePicker
          startDate={this.state.startDate}
          startDatePlaceholderText="Từ ngày"
          startDateId="startDate"
          endDate={this.state.endDate}
          endDatePlaceholderText="Đến ngày"
          endDateId="endDate"
          onDatesChange={({ startDate, endDate }) => this.onHandleDateImageChange(startDate, endDate)}
          focusedInput={this.state.focusedInput}
          onFocusChange={(focusedInput) => this.setState({ focusedInput })}
          isOutsideRange={(day) => false}
          displayFormat="DD/MM/YYYY"
          enableOutsideDays
          minimumNights={0}
          showClearDates
        />
      </div>
    );
  };

  handleSendEmail = (payload) => {
    this.props
      .sendEmail(payload)
      .then(() => {
        toast.info(this.props.formAlertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: 2000
        });
        this.props.setCloseEmailModal();
      })
      .catch(() => {
        toast.error(this.props.formAlertMessage, {
          position: toast.POSITION.TOP_CENTER,
          autoClose: 2000
        });
      });
  };
  onChangeStatePageImage = (page) => {
    const images = this.state.images;
    this.props.setImagesEmail({
      data: images[page - 1] || [],
      pagination: {
        PageSize,
        totalPage: images.length,
        totalRecord: this.state.totalRecord
      }
    });
  };
  render() {
    const { startDate, endDate } = this.state;
    const startDateFormat = startDate ? moment(startDate).format('YYYY-MM-DD') : '';
    const endDateFormat = endDate ? moment(endDate).format('YYYY-MM-DD') : '';
    const url = `/Consignment/getAllResourceByDate?fromDate=${startDateFormat}&toDate=${endDateFormat}&page=1&pagesize=9`;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={this.props.isOpenEmailFormModal}
                toggle={() => this.props.setCloseEmailModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.props.setCloseEmailModal()}>Gửi Email cho khách hàng</ModalHeader>
                <ModalBody>
                  {this.props.selectedDriverPLan && this.props.selectedDriverPLan.length ? (
                    <EmailForm
                      onHandleSubmit={this.handleSendEmail}
                      isRenderSelectTemplate={true}
                      isRenderSelectImageButton={true}
                      onChangePageSelectImage={this.onChangeStatePageImage}
                      // alwayRenderButtonImage={true}
                    />
                  ) : (
                    <EmailForm
                      onHandleSubmit={this.handleSendEmail}
                      isRenderSelectTemplate={true}
                      isRenderSelectImageButton={true}
                      urlGetImage={url}
                      renderCustomeHearder={this.renderCustomeHeaderImageGrid}
                      onChangePageSelectImage={this.onChangePageImage}
                      alwayRenderButtonImage={true}
                      focusedInput={this.state.focusedInput}
                    />
                  )}
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }
}

const mapStateToProps = (state, props) => ({
  ...state.EmailStore,
  ...props
});

const mapDispatchToProps = {
  setOpenEmailModal,
  setCloseEmailModal,
  fetchImageEmail,
  sendEmail,
  setImagesEmail
};

export default connect(mapStateToProps, mapDispatchToProps)(EmailReceipt);

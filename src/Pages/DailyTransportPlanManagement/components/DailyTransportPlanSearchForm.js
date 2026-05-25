// Import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
import { Tooltip } from 'antd';
// import custom utils
import { retrieveFormValues } from 'commons/utils';
import { SCREEN_NAME } from 'const/common';
import moment from 'moment';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import { renderField } from 'views/FormComponent/CustomInput';
import renderDateRangePicker from 'views/renderDateRangePicker';

//#region constant START
export const DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME = 'DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME';
//#endregion

class DailyTransportPlanSearchForm extends Component {
  static defaultProps = {
    IsPagination: true,
  }
  onClickSearch = (rangeDate) => {
    this.props.onClickSearch(rangeDate);
  };

  onClickAdd = () => {
    this.props.onClickOpenFormModal({}, 'add');
  };

  onClickAddMultiTrucking = () => {
    this.props.onClickOpenFormCreateMultiTruckingModal();
  };

  renderAppearSearchHeader() {
    return (
      <Row style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Col lg={this.props.screenName === SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key ? 6 : 4} md={6} sm={12}>
          {this.props.screenName === SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key ? (
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                  <span style={{ fontStyle: 'italic', marginLeft: '5px' }}>Ngày vận chuyển</span>
                </InputGroupText>
              </InputGroupAddon>
              <Field
                name="TruckingDateRange"
                component={renderDateRangePicker}
                onChange={(startDate, endDate) => this.onClickSearch(startDate, endDate)}
              />
            </InputGroup>
          ) : (
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                </InputGroupText>
              </InputGroupAddon>
              <Field
                type="month"
                name="monthYear"
                component={renderField}
                onChange={(e) => this.onClickSearch(e.target.value)}
              />
            </InputGroup>
          )}
        </Col>
        <Col lg={4} md={4} sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
              <Tooltip title="Thêm mới kế hoạch VC">
                <Button color="success" onClick={this.onClickAdd} className="float-right">
                  <i className="fa fa-plus" /> Thêm mới
                </Button>
              </Tooltip>
              <Tooltip title="Thêm chuyến cho cont hàng có chuyển xe">
                <Button color="success" onClick={this.onClickAddMultiTrucking} className="float-right">
                  <i className="fa fa-plus" /> Ghép tuyến
                </Button>
              </Tooltip>
            </InputGroupAddon>

            {this.props.IsPagination && (
              <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
                <CustomizePaginationNew
                  {...this.props?.pagination}
                  onChange={(page) => this.props.handleOnChangePage(page)}
                />
              </InputGroupAddon>
            )}
          </InputGroup>
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div>
        <Row className=" mb-1">
          <Col lg={12} md={12} sm={12}>
            {this.renderAppearSearchHeader()}
          </Col>
        </Row>
      </div>
    );
  }
}

DailyTransportPlanSearchForm.propTypes = {
  onClickSearch: PropTypes.func,
  onClickAdd: PropTypes.func
};

function getFormInitialValues(state, props) {
  const initialValues = {
    SearchValue: '',
    monthYear: moment().format('yyyy-MM'),
    TruckingDateRange: {
      startDate: moment(),
      endDate: moment().add('days', 1)
    },
    CustomerName: null,
    ConsignmentCode: null,
    ShippingLine: null
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const searchFormData = retrieveFormValues(state, DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData,
    ...state.dailyTransportPlanStore
  };
}

export default connect(mapStateToProps)(
  reduxForm({ form: DAILY_TRANSPORT_PLAN_SEARCH_FORM_NAME })(DailyTransportPlanSearchForm)
);

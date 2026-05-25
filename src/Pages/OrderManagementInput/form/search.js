import React, { PureComponent } from 'react';
import { connect } from 'react-redux';
import { Button, Col, FormGroup, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
import { Tooltip } from 'antd';
import { isEmptyArray } from 'commons/utils';
import { DAY_NUMBER_SEARCH_RANGE } from 'const/common';
import BaseInfoModalBtn from 'containers/BaseInfoModalBtn';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import renderDateRangePicker from 'views/renderDateRangePicker';

// React DateRangePicker
import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import './react_dates_overrides.css';
// import { retrieveFormValues } from '../../../commons/utils';

class Search extends PureComponent {
  static defaultProps = {
    IsPagination: true,
  }
  constructor(props) {
    super(props);
    this.state = {
      showSearch: true
    };
  }
  onShowHideSearch = () => {
    this.setState({ showSearch: !this.state.showSearch });
  };

  handelOnPress(event) {
    if (event.key === 'Enter') {
      this.onSearch(1);
    }
  }
  onSearch = () => {
    this.props.onSearch(1);
  };
  onChangeRangeDate = (data) => {
    const searchFormData = { DateRange: data };
    this.props.onSearch(undefined, undefined, searchFormData);
  };
  render() {
    return (
      <div>
        <Row>
          <Col lg={6} md={6} sm={6}>
            <FormGroup style={{ display: 'flex' }}>
              {/* <InputGroup> */}
              <InputGroupAddon className="searchTextIcon" addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"> Ngày tạo lô</i>
                </InputGroupText>
              </InputGroupAddon>
              <Field name="DateRange" component={renderDateRangePicker} onChange={this.onChangeRangeDate} />
              {/* <InputGroupAddon addonType="prepend" className="searchTextIcon">
                <InputGroupText>
                  <i className="fa fa-text-width"></i>
                </InputGroupText>
              </InputGroupAddon> */}
              {/* <div
                style={this.props.IsAdd ? { width: 'calc(60% - 200px)' } : { width: 'calc(60% - 210px)' }}
                className="ml-4"
              >
                <Field
                  type="text"
                  component={renderField}
                  name="value"
                  label={this.props.placeholder}
                  onKeyDown={(e) => this.handelOnPress(e)}
                />
              </div>

              <InputGroupAddon addonType="prepend">
                <Button type="button" color="primary" onClick={(event) => this.onSearch(1)}>
                  <i className="fa fa-search" /> Tìm kiếm
                </Button>
              </InputGroupAddon> */}
              {/* </InputGroup> */}
            </FormGroup>
          </Col>
          <Col lg={6} md={6} sm={6}>
            <InputGroup className="header-table-actions-and-paging">
              {this.props.IsPayment ? (
                <Tooltip title="Tích cảnh báo đã đến hạn thanh toán">
                  <Button
                    disabled={isEmptyArray(this.props.paymentTerm)}
                    className="btn-success pr-2"
                    onClick={() => this.props.handleOpenModalPaymentTerm()}
                  >
                    <i className="fa fa-exclamation-triangle" aria-hidden="true"></i>Hạn thanh toán
                  </Button>
                </Tooltip>
              ) : null}
              {this.props.IsPayment ? (
                <Button
                  disabled={isEmptyArray(this.props.paymentTerm)}
                  className="btn-success pr-2"
                  onClick={() => this.props.handleOpenModalDateStrip()}
                >
                  <i className="fa fa-lock" aria-hidden="true"></i>Chốt Debit
                </Button>
              ) : null}
              {this.props.IsAdd ? (
                <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
                  <Button color="success" onClick={() => this.props.onClickAdd()} style={{ marginBottom: 5 }}>
                    {' '}
                    <i className="fa fa-plus" /> Thêm mới
                  </Button>
                  <BaseInfoModalBtn tooltip={'Loại container'} modalTitle={'Thông tin loại container'} />
                </InputGroupAddon>
              ) : null}
              {this.props.IsPagination && (
                <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
                  <CustomizePaginationNew {...this.props.pagination} onChange={(page) => this.props.onChangePage(page)} />{' '}
                </InputGroupAddon>
              )}
            </InputGroup>
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  // const searchFormData = retrieveFormValues(state, 'SearchOderManagement')
  return {
    initialValues: {
      DateRange: {
        startDate: moment().subtract(DAY_NUMBER_SEARCH_RANGE, 'days'),
        endDate: moment()
      },
      value: ''
    }
  };
};

const mapDispatchToProps = {};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'SearchOderManagement'
  })(Search)
);

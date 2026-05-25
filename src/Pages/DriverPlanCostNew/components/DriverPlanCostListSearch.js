import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Button, Col, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { isNull, isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import { DRIVER_PLAN_STATUSES, GOOD_TYPE, PAGE_SIZE_GET_ALL } from 'const/common';
import moment from 'moment';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import { SearchableSelectInput } from 'views/FormComponent/CustomInput';
import renderDateRangePicker from 'views/renderDateRangePicker';

//#region constant START
export const DRIVER_PLAN_COST_SEARCH_CODES = {
  MA_LO: 1,
  KHACH_HANG: 2,
  LAI_XE: 3,
  SO_XE: 4,
  TRANG_THAI_DIEU_XE: 5,
  SO_CONT: 6,
  CHU_XE: 7,
  HINH_THUC_VAN_CHUYEN: 8
};
const TRUCKING_TYPE_ID = [
  { value: 1, label: 'Hàng rời' },
  { value: 2, label: 'Hàng cont' },
  { value: 3, label: 'Hàng kiện' }
];

export const DRIVER_PLAN_COST_SEARCH_OPTIONS = [
  {
    value: DRIVER_PLAN_COST_SEARCH_CODES.MA_LO,
    label: 'Mã lô'
  },
  {
    value: DRIVER_PLAN_COST_SEARCH_CODES.KHACH_HANG,
    label: 'Khách hàng'
  },
  {
    value: DRIVER_PLAN_COST_SEARCH_CODES.LAI_XE,
    label: 'Lái xe'
  },
  {
    value: DRIVER_PLAN_COST_SEARCH_CODES.SO_XE,
    label: 'Số xe'
  },
  {
    value: DRIVER_PLAN_COST_SEARCH_CODES.TRANG_THAI_DIEU_XE,
    label: 'Trạng thái điều xe',
    optionField: 'statusList'
  },
  // {
  //   value: DRIVER_PLAN_COST_SEARCH_CODES.SO_CONT,
  //   label: 'Số cont'
  // },
  {
    value: DRIVER_PLAN_COST_SEARCH_CODES.CHU_XE,
    label: 'Chủ xe'
  },
  {
    value: DRIVER_PLAN_COST_SEARCH_CODES.HINH_THUC_VAN_CHUYEN,
    label: 'Hình thức vận chuyển',
    optionField: 'TruckingType'
  }
];

const SEARCH_MODES_DATE = [
  { value: 0, label: 'Ngày điều xe' },
  { value: 1, label: 'Ngày xe đi' }
];

export const initialValuesAddingForm = {
  GoodTypeId: GOOD_TYPE.RETAIL_ODR_MNG,
  // TruckingTypeId: TRUCKING_TYPE.CONT,
  // Routes: [{}, {}],
  DepartureDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
  ReturnDate: moment().format('YYYY-MM-DDTHH:mm:ss'),
  TruckingDate: moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
  DeliveryDate: moment().format('YYYY-MM-DD'),
  TrunckingStatusId: DRIVER_PLAN_STATUSES.NOT_TRANSPORT,
  //default hàng nội địa
  GoodsType: 3,
  TruckingPlanGroup: [{ TruckingTypeId: 1, IsContainerList: false }]
  // ...addingDriverPlan
};

export const DRIVER_PLAN_COST_SEARCH_FORM_NAME = 'DriverPlanCostListSearch';
//#endregion

class DriverPlanCostListSearch extends Component {
  onClickSearch = () => {
    this.props.onClickSearch();
  };

  onClickAdd = () => {
    this.props.onClickOpenDriverPlanCostAddingModal(initialValuesAddingForm);
  };

  onClickImportExcel = () => {
    return this.props.onClickOpenImportExcelModal();
  };

  onChangeFile = (file) => {
    return this.props.onChangeUploadFile(file);
  };
  resetSearchValue = () => {
    this.props.change('SearchValue', '');
    this.props.change('SearchSelect', '');
  };
  onChangeModeSearchDate = (value) => {
    this.props.onClickSearch(value);
  };
  onChangeTruckingDateRange = (value) => {
    this.props.onClickSearch(undefined, value);
  };

  renderAppearSearchHeader() {
    const {
      searchFormData: { SearchType, SearchValue }
    } = this.props;
    const searchType = getValue(SearchType);
    const searchTypeHasValue = !isNull(searchType);
    const searchTypeName = DRIVER_PLAN_COST_SEARCH_OPTIONS.find((item) => item.value === searchType);
    const searchValueIsNull = isNullOrEmpty(SearchValue);
    return (
      <Row form>
        <Col lg={2} md={5} sm={12}>
          <Field
            type="select"
            name="modeSearchDate"
            options={SEARCH_MODES_DATE}
            component={SearchableSelectInput}
            placeholder="Chọn ngày tìm kiếm"
            isClearable={false}
            onChange={(e) => this.onChangeModeSearchDate(e)}
          />
        </Col>
        <Col lg={5} md={7} sm={12}>
          <InputGroup>
            <InputGroupAddon className="searchTextIcon" addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <Field
              name="TruckingDateRange"
              component={renderDateRangePicker}
              onChange={(e) => this.onChangeTruckingDateRange(e)}
            />
          </InputGroup>
        </Col>
        {/* <Col lg={2} md={6} sm={12} style={{ marginLeft: -70 }}>
          <Field
            type="select"
            name="SearchType"
            options={DRIVER_PLAN_COST_SEARCH_OPTIONS}
            component={SearchableSelectInput}
            placeholder="Chọn loại"
            isClearable
            onChange={(e) => this.resetSearchValue()}
          />
        </Col>
        {SearchType?.optionField ? (
          <Col lg={2} md={6} sm={12}>
            <Field
              type="select"
              name="SearchSelect"
              component={SearchableSelectInput}
              placeholder={`Chọn ${SearchType.label.toLowerCase()}`}
              options={this.props[SearchType.optionField]}
              isClearable
            />
          </Col>
        ) : SearchType ? (
          <Col lg={2} md={6} sm={12}>
            <Field
              type="text"
              name="SearchValue"
              component={renderField}
              label={`Nhập ${SearchType.label.toLowerCase()}`}
              onKeyUp={(e) => this.props.handleKeyUp(e)}
            />
          </Col>
        ) : null} */}

        {/* <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
          <Button
            type="button"
            color="primary"
            onClick={() => this.onClickSearch()}
            style={{ paddingLeft: 2, paddingRight: 4, border: 7 }}
            // disabled={searchTypeHasValue && searchValueIsNull}
          >
            <i className="fa fa-search" /> Tìm kiếm
          </Button>
        </InputGroupAddon> */}
        {/* <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
          <FileUploaderButton
            label="Nhập từ excel"
            onChangeFile={this.onChangeFile}
            onClickRaiseButton={this.onClickImportExcel}
          />
        </InputGroupAddon> */}
        <Col style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
            <Button onClick={() => this.props.onSearch(1, undefined, undefined, PAGE_SIZE_GET_ALL)}>
              <i className="fas fa-arrow-down"></i> In hết
            </Button>
          </InputGroupAddon>
          <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
            <Button color="success" onClick={() => this.onClickAdd()}>
              {' '}
              <i className="fa fa-plus" /> Điều xe
            </Button>
          </InputGroupAddon>
          <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
            <Link to="/management/map" className="btn btn-info">
              <i className="fa fa-map-marker" /> Bản đồ
            </Link>
          </InputGroupAddon>
          {/* <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
            <CustomizePaginationNew {...this.props.pagination} onChange={this.props.onChangePage} />{' '}
          </InputGroupAddon> */}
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

DriverPlanCostListSearch.propTypes = {
  onClickSearch: PropTypes.func,
  onClickImportExcel: PropTypes.func,
  onClickAdd: PropTypes.func,
  onChangeUploadFile: PropTypes.func,
  handleKeyUp: PropTypes.func
};

function getFormInitialValues(state, props) {
  const initialValues = {
    TruckingDateRange: {
      startDate: moment().subtract(15, 'days'),
      endDate: moment()
    },
    SearchType: DRIVER_PLAN_COST_SEARCH_OPTIONS[0],
    SearchValue: '',
    modeSearchDate: SEARCH_MODES_DATE[0]
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const searchFormData = retrieveFormValues(state, DRIVER_PLAN_COST_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData,
    TruckingType: TRUCKING_TYPE_ID,
    statusList: normalizeToOptions(state.statusInfoStore.statusInfoDriverPlan.data, 'StatusName'),
    ...state.driverPlanCostStore
  };
}

export default connect(mapStateToProps)(
  reduxForm({ form: DRIVER_PLAN_COST_SEARCH_FORM_NAME })(DriverPlanCostListSearch)
);

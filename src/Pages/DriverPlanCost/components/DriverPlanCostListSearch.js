import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
import { normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import moment from 'moment';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import { SearchableSelectInput } from 'views/FormComponent/CustomInput';
import renderDateRangePicker from 'views/renderDateRangePicker';

import FileUploaderButton from './FIleUploaderButton';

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

export const DRIVER_PLAN_COST_SEARCH_FORM_NAME = 'DriverPlanCostListSearch';
//#endregion

class DriverPlanCostListSearch extends React.PureComponent {
  onClickSearch = () => {
    this.props.onClickSearch();
  };

  onClickAdd = () => {
    this.props.onClickOpenDriverPlanCostAddingModal();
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

  onChangeModeSearchDate = (e) => {
    const searchFormData = {
      ...this.props.searchFormData,
      modeSearchDate: e
    };
    this.props.onClickSearch(undefined, undefined, searchFormData);
  };

  onChangeTruckingDateRange = (e) => {
    const searchFormData = {
      ...this.props.searchFormData,
      TruckingDateRange: e
    };
    this.props.onClickSearch(undefined, undefined, searchFormData);
  };

  renderAppearSearchHeader() {
    // const {
    //   searchFormData: { SearchType, SearchValue }
    // } = this.props;
    // const searchType = getValue(SearchType);
    // const searchTypeHasValue = !isNull(searchType);
    // const searchTypeName = DRIVER_PLAN_COST_SEARCH_OPTIONS.find((item) => item.value === searchType);
    // const searchValueIsNull = isNullOrEmpty(SearchValue);
    return (
      <Row form>
        <Col lg={2} md={6} sm={12}>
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
        <Col lg={5} md={6} sm={12}>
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
        <Col className="inputGruopFlex">
          <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
            <FileUploaderButton
              label="Nhập từ excel"
              onChangeFile={this.onChangeFile}
              onClickRaiseButton={this.onClickImportExcel}
            />
          </InputGroupAddon>
          <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
            <Button block color="success" onClick={() => this.props.onClickOpenDriverPlanCostAddingModal()}>
              {' '}
              <i className="fa fa-plus" /> Điều xe
            </Button>
          </InputGroupAddon>
          {/* <InputGroupAddon addonType="prepend" style={{ marginLeft: 5 }}>
            <CustomizePaginationNew {...this.props.pagination} onChange={(page) => this.props.onChangePage(page)} />
          </InputGroupAddon> */}
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div>
        <Row className="mb-1">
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

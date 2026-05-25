// Import library
import React, { Component, PureComponent } from 'react';
import { connect } from 'react-redux';
import { Button, Col, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
import { normalizeToOptions } from 'commons/SelectUtils';
// import custom utils
import { retrieveFormValues } from 'commons/utils';
import moment from 'moment';
import { PURCHASE_TAB } from 'Pages/Repair/PurchasingAndQuotation/containers/QuotationListContainer';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
// import custom components
import renderDateRangePicker from 'views/renderDateRangePicker';

//#region constant START
export const QUOTATION_SEARCH_FORM_NAME = 'QUOTATION_SEARCH_FORM_NAME';
//#endregion

class QuotationSearchForm extends PureComponent {
  onClickSearch = () => {
    this.props.onClickSearch();
  };

  onClickAdd = () => {
    this.props.onClickOpenFormModal();
  };

  handelOnPress = (event) => {
    if (event.key === 'Enter') {
      this.onClickSearch();
    }
  };

  onChangeSparePartGroups = (value) => {
    this.props.onChangeSparePartGroups(value);
  };

  onChangeDateRange = (DateRange) => {
    const searchFormData = { ...this.props.searchFormData, DateRange };
    this.props.onClickSearch(searchFormData);
  };

  renderAppearSearchHeader() {
    const pagination =
      this.props.activeTab === PURCHASE_TAB ? this.props.paginationPurchasing : this.props.paginationQuotationStore;
    return (
      <Row form>
        {/* <div
          style={{
            width: 'calc(100% - 215px)'
          }}
        > */}
        {/* <Row> */}
        {this.props.activeTab === PURCHASE_TAB ? (
          <Col lg={6} md={12}>
            <Field
              type="select"
              component={SearchableSelectInput}
              options={this.props.SparePartGroups}
              name="SparePartGroupId"
              placeholder="Chọn loại kho"
              onChange={this.onChangeSparePartGroups}
            />
          </Col>
        ) : null}

        <Col lg={6} md={12} sm={12}>
          <InputGroup>
            <InputGroupAddon className="searchTextIcon" addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>{' '}
                <span style={{ fontStyle: 'italic', marginLeft: '5px' }}>Ngày đề xuất</span>
              </InputGroupText>
            </InputGroupAddon>
            <Field
              name="DateRange"
              component={renderDateRangePicker}
              onChange={({ startDate, endDate }) => this.onChangeDateRange({ startDate, endDate })}
            />
          </InputGroup>
        </Col>
        {/* </Row> */}
        {/* </div> */}

        {/* </div> */}
        {/* <div style={{ display: 'flex', float: 'right' }}>
          <InputGroupAddon addonType="append" style={{ marginLeft: 5 }}>

          </InputGroupAddon>
        </div> */}
      </Row>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col lg={12} md={12} sm={12}>
            {this.renderAppearSearchHeader()}
          </Col>
        </Row>
      </div>
    );
  }
}

QuotationSearchForm.propTypes = {
  onClickSearch: PropTypes.func,
  onClickAdd: PropTypes.func,
  activeTab: PropTypes.number,
  handleOpenModalChooseAction: PropTypes.func
};

function getFormInitialValues(state, props) {
  const initialValues = {
    SearchValue: '',
    SparePartGroupId: null,
    DateRange: {
      startDate: moment().subtract(20, 'd'),
      endDate: moment()
    }
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const searchFormData = retrieveFormValues(state, QUOTATION_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData,
    SparePartGroups: normalizeToOptions(state.SparePartStore.sparePartGroup, 'Name'),
    paginationPurchasing: state.ImportSparePartStore?.dataPerPage?.data?.pagination,
    paginationQuotationStore: state.quotationStore?.pagination
  };
}

export default connect(mapStateToProps)(reduxForm({ form: QUOTATION_SEARCH_FORM_NAME })(QuotationSearchForm));

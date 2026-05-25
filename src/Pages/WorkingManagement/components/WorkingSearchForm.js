// Import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, InputGroup, InputGroupAddon, InputGroupText, Row } from 'reactstrap';
import { getValue } from 'commons/SelectUtils';
// import custom utils
import { dispatchFunctionMap, retrieveFormValues } from 'commons/utils';
import { SEARCH_BY_APPROVER, SEARCH_BY_ASSIGNEE } from 'Pages/WorkingManagement/containers/WorkingSearchFormContainer';
import PropTypes from 'prop-types';
import { change, Field, reduxForm } from 'redux-form';
// import custom components
import { SearchableSelectInput } from 'views/FormComponent/CustomInput';
import renderDateRangePicker from 'views/renderDateRangePicker';

import 'Pages/WorkingManagement/styles/style.css';

//#region constant START
export const WORKING_SEARCH_FORM_NAME = 'WORKING_SEARCH_FORM_NAME';
//#endregion

class WorkingSearchForm extends Component {
  onChangeDate = (values) => {
    const searchFormData = {
      ...this.props.searchFormData,
      DateRange: values
    };
    this.props.onClickSearch(searchFormData);
  };
  onChangeStatus = (values) => {
    const searchFormData = {
      ...this.props.searchFormData,
      status: values
    };
    this.props.onClickSearch(searchFormData);
  };
  onChangeGroup = (values) => {
    const searchFormData = {
      ...this.props.searchFormData,
      workGroupId: values
    };
    this.props.onClickSearch(searchFormData);
  };
  onChangeApprover = (values) => {
    const searchFormData = {
      ...this.props.searchFormData,
      ApproverId: values
    };
    this.props.onClickSearch(searchFormData);
  };
  onChangeAssignee = (values) => {
    const searchFormData = {
      ...this.props.searchFormData,
      AssigneeId: values
    };
    this.props.onClickSearch(searchFormData);
  };
  renderAppearSearchHeader() {
    const {
      // handleSubmit, onClickSearch,
      onClickOpenFormModal,
      searchFormData
    } = this.props;
    return (
      <div>
        <Row form className="formSearch" style={{ margin: 0 }}>
          <Col lg={3} md={4} sm={12} className="customInputDate">
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <InputGroupText>
                  <i className="fa fa-calendar"></i>
                  <span style={{ fontStyle: 'italic', marginLeft: '5px' }}>Ngày BĐ</span>
                </InputGroupText>
              </InputGroupAddon>
              <Field
                name="DateRange"
                component={renderDateRangePicker}
                onChange={(values) => this.onChangeDate(values)}
                // onChange={handleSubmit((values) => onClickSearch(values))}
              />
            </InputGroup>
          </Col>
          <Row style={{display: 'flex', justifyContent: 'flex-end', width: '51%'}}>
          <Col llg={2} md={4} sm={12} className="customInputSelect">
            <Field
              type="select"
              name="status"
              options={this.props.workingStatuses}
              component={SearchableSelectInput}
              placeholder="Chọn trạng thái"
              isClearable
              onChange={(values) => this.onChangeStatus(values)}
            />
          </Col>
          <Col lg={2} md={4} sm={12} className="customInputSelect">
            <Field
              type="select"
              name="workGroupId"
              options={this.props.workGroups}
              component={SearchableSelectInput}
              placeholder="Chọn nhóm"
              isClearable
              onChange={(values) => this.onChangeGroup(values)}
            />
          </Col>

          <Col lg={2} md={4} sm={12} className="customInputSelect">
            <Field
              type="select"
              name="SearchMode"
              options={this.props.SearchMode}
              component={SearchableSelectInput}
              placeholder="Chọn thông tin lọc"
              isClearable
              onChange={(value) => this.props.onChangeSearchMode(value)}
            />
          </Col>
          {getValue(searchFormData.SearchMode) === SEARCH_BY_APPROVER ? (
            <Col lg={2} md={4} sm={12} className="customInputSelect">
              <Field
                type="select"
                name="ApproverId"
                options={this.props.listApproverFilter}
                component={SearchableSelectInput}
                placeholder="Chọn người phê duyệt"
                isClearable
                onChange={(values) => this.onChangeApprover(values)}
                // onChange={(value) => this.props.onChangeApproverFilter(value)}
              />
            </Col>
          ) : null}
          {getValue(searchFormData.SearchMode) === SEARCH_BY_ASSIGNEE ? (
            <Col lg={2} md={4} sm={12} className="customInputSelect">
              <Field
                type="select"
                name="AssigneeId"
                options={this.props.listAssigneeFilter}
                component={SearchableSelectInput}
                placeholder="Chọn người thực hiện"
                isClearable
                onChange={(values) => this.onChangeAssignee(values)}
                // onChange={(value) => this.props.onChangeApproverFilter(value)}
              />
            </Col>
          ) : null}
          </Row>

          {/* <Col lg={2} md={4} sm={12} style={{ display: 'flex', justifyContent: 'flex-end' }} className="customButton">
            <Button color="success" onClick={() => onClickOpenFormModal()}>
              <i className="fa fa-plus" /> Thêm mới
            </Button>
          </Col> */}
        </Row>
      </div>
    );
  }

  render() {
    return this.renderAppearSearchHeader();
  }
}

WorkingSearchForm.propTypes = {
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onChangeSearchMode: PropTypes.func
  // SearchMode: PropTypes.func
};

function getFormInitialValues(state, props) {
  const initialValues = {
    SearchValue: ''
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const searchFormData = retrieveFormValues(state, WORKING_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {
    change
  };

  return dispatchFunctionMap(functionsMap)(dispatch);
}
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(reduxForm({ form: WORKING_SEARCH_FORM_NAME })(WorkingSearchForm));

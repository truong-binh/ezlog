// Import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, InputGroup, InputGroupAddon, Row } from 'reactstrap';
// import custom utils
import { retrieveFormValues } from 'commons/utils';
import { headerPaging } from 'const/styleConstant';
import { WORK_SETTING_SEARCH_FORM_NAME } from 'Pages/WorkSettingManagement/constants';
import { TAB_INFOS } from 'Pages/WorkSettingManagement/containers/WorkSettingContainer';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';

import renderField from 'views/FormComponent/renderField';

//#region constant START
//#endregion

class WorkSettingSearchForm extends Component {
  renderAppearSearchHeader() {
    const pagination = this.props[TAB_INFOS[this.props.activeTab]?.paginationName];
    return (
      <Row form>
        <Col lg={12} md={12} sm={12}>
          <InputGroup className={headerPaging}>
            <Field type="hidden" name="SearchValue" component={renderField} label={`Nhập tên tìm kiếm`} />
          </InputGroup>
        </Col>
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

WorkSettingSearchForm.propTypes = {
  onClickSearch: PropTypes.func,
  onClickAdd: PropTypes.func
};

function getFormInitialValues(state, props) {
  const initialValues = {
    SearchValue: ''
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const searchFormData = retrieveFormValues(state, WORK_SETTING_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData,
    workGroupPagination: state.workGroupStore.pagination,
    workingTypePagination: state.workingTypeStore.pagination,
    workingPriorityPagination: state.workingPriorityStore.pagination,
    ...state.commonStore
  };
}

export default connect(mapStateToProps)(reduxForm({ form: WORK_SETTING_SEARCH_FORM_NAME })(WorkSettingSearchForm));

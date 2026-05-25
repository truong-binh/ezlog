// Import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, InputGroup, InputGroupAddon, Row } from 'reactstrap';
// import custom utils
import { retrieveFormValues } from 'commons/utils';
import { SCREEN_NAME } from 'const/common';
import PropTypes from 'prop-types';
import { Field, reduxForm } from 'redux-form';
// import custom components
import { renderField } from 'views/FormComponent/CustomInput';

//#region constant START
export const WORKING_APPROVAL_STATUS_SEARCH_FORM_NAME = 'WORKING_APPROVAL_STATUS_SEARCH_FORM_NAME';
//#endregion

class WorkingApprovalStatusSearchForm extends Component {
  onClickSearch = () => {
    this.props.onClickSearch();
  };

  onClickAdd = () => {
    this.props.onClickOpenFormModal();
  };

  renderAppearSearchHeader() {
    return (
      <Row form>
        <Col lg={12} md={12} sm={12}>
          <InputGroup>
            <Field
              type="text"
              name="SearchValue"
              component={renderField}
              label={`Nhập tên ${SCREEN_NAME.WORKING_APPROVAL_STATUS_LIST.value}`}
            />
            <InputGroupAddon addonType="append" style={{ marginLeft: 5 }}>
              <Button
                type="button"
                color="primary"
                onClick={() => this.onClickSearch()}
                style={{ paddingLeft: 2, paddingRight: 4, border: 7 }}
              >
                <i className="fa fa-search" /> Tìm kiếm
              </Button>
            </InputGroupAddon>
            <InputGroupAddon addonType="append" style={{ marginLeft: 5 }}>
              <Button
                block
                color="success"
                onClick={() => this.onClickAdd()}
                style={{ paddingLeft: 2, paddingRight: 4, border: 7 }}
              >
                <i className="fa fa-plus" /> Thêm mới
              </Button>
            </InputGroupAddon>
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

WorkingApprovalStatusSearchForm.propTypes = {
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
  const searchFormData = retrieveFormValues(state, WORKING_APPROVAL_STATUS_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData
  };
}

export default connect(mapStateToProps)(
  reduxForm({ form: WORKING_APPROVAL_STATUS_SEARCH_FORM_NAME })(WorkingApprovalStatusSearchForm)
);

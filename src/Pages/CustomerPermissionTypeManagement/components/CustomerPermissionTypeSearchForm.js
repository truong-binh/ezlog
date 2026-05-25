// Import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, InputGroup, InputGroupAddon, Row } from 'reactstrap';
// import custom utils
import { retrieveFormValues } from 'commons/utils';
import PropTypes from 'prop-types';
import { reduxForm } from 'redux-form';

//#region constant START
export const CUSTOMER_PERMISSION_TYPE_SEARCH_FORM_NAME = 'CUSTOMER_PERMISSION_TYPE_SEARCH_FORM_NAME';
//#endregion

class CustomerPermissionTypeSearchForm extends Component {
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
          <InputGroup style={{ display: 'block' }}>
            {/* <Field
              type="text"
              name="SearchValue"
              component={renderField}
              label={`Nhập tên ${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.value}`}
            />
            <InputGroupAddon addonType="append" style={{ marginLeft: 5 }}>
              <Button
                type="button"
                color="primary"
                onClick={() => this.onClickSearch()}
                style={{ paddingLeft: 2, paddingRight: 4, border: 7 }}
              >
                <i className="fa fa-search" /> Tìm kiếm
              </Button>
            </InputGroupAddon> */}
            <InputGroupAddon style={{ marginRight: 6, float: 'right' }}>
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

CustomerPermissionTypeSearchForm.propTypes = {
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
  const searchFormData = retrieveFormValues(state, CUSTOMER_PERMISSION_TYPE_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData
  };
}

export default connect(mapStateToProps)(
  reduxForm({ form: CUSTOMER_PERMISSION_TYPE_SEARCH_FORM_NAME })(CustomerPermissionTypeSearchForm)
);

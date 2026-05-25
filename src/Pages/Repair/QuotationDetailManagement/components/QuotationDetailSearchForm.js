// Import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, Row } from 'reactstrap';
// import custom utils
import { retrieveFormValues } from 'commons/utils';
import PropTypes from 'prop-types';
import { reduxForm } from 'redux-form';

//#region constant START
export const QUOTATION_DETAIL_SEARCH_FORM_NAME = 'QUOTATION_DETAIL_SEARCH_FORM_NAME';
//#endregion

class QuotationDetailSearchForm extends Component {
  onClickSearch = () => {
    this.props.onClickSearch();
  };

  onClickAdd = () => {
    this.props.onClickOpenFormModal();
  };

  onClickComplete = () => {
    this.props.onClickComplete();
  };

  renderAppearSearchHeader() {
    // const disableComplete = !this.props.quotation || this.props.quotation?.QuotationStatus !== HAVE_APPROVED_DETAIL;
    // const isCompleted = this.props.quotation?.QuotationStatus === COMPLETE_STATUS_ID;
    return (
      <Row form>
        <Col lg={12} md={12} sm={12} style={{ textAlign: 'right' }}>
          {/* <Button color="success" onClick={() => this.onClickComplete()} disabled={isCompleted}>
            <i class="fas fa-lock"></i> Hoàn thành
          </Button> */}
          <Button color="success" onClick={() => this.onClickAdd()}>
            <i className="fa fa-plus" /> Thêm mới
          </Button>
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

QuotationDetailSearchForm.propTypes = {
  onClickSearch: PropTypes.func,
  onClickAdd: PropTypes.func,
  viewFile: PropTypes.func
};

function getFormInitialValues(state, props) {
  const initialValues = {
    SearchValue: ''
  };
  return initialValues;
}

function mapStateToProps(state, props) {
  const searchFormData = retrieveFormValues(state, QUOTATION_DETAIL_SEARCH_FORM_NAME);
  return {
    initialValues: getFormInitialValues(state, props),
    searchFormData,
    quotation: state.quotationStore.quotationRequest
  };
}

export default connect(mapStateToProps)(
  reduxForm({ form: QUOTATION_DETAIL_SEARCH_FORM_NAME })(QuotationDetailSearchForm)
);

import React from 'react';
import { connect } from 'react-redux';
import { Button, Form, FormGroup } from 'reactstrap';
import { dispatchFunctionMap } from 'commons/utils';
import httpClient from 'HttpClient';
import { change, FieldArray, reduxForm } from 'redux-form';

import FeeArrayForm from './FeeArrayForm';
const feeCategories = [
  {
    value: 14,
    label: 'Phí dịch vụ'
  },
  {
    value: 2,
    label: 'Phí chi hộ trả hộ'
  },
  {
    value: 6,
    label: 'Phí dịch vụ hải quan'
  },
  {
    value: 8,
    label: 'Dịch vụ thông quan'
  },
  {
    value: 9,
    label: 'Chứng từ'
  },
  {
    value: 7,
    label: 'Phí khác'
  },
  {
    value: 1,
    label: 'Phí hải quan (QTNB)'
  }
];

class ConfirmMoveForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  getFeeDetail = (id) => {
    if (!id) return;
    httpClient.get(`/AdvanceOnConsignment/getAll/${id}`, {}).then((res) => {
      const feeData = res?.data?.data?.data ?? [];
      const dataMapping = feeData.map((el) => {
        return { ...el, FeeName: el?.StandardFeeName ? el?.StandardFeeName : el?.FeeName ?? '' };
      });
      this.props.change('FeeTypes', dataMapping);
      this.props.change('OldFeeTypes', dataMapping);
    });
  };

  componentDidMount() {
    this.getFeeDetail(this.props?.consignmentId);
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    return (
      <React.Fragment>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
          <FieldArray name="FeeTypes" component={FeeArrayForm} options={feeCategories} />
          {/* <FormGroup>
                <Label for="FeeCategoryId">Chọn nhóm phí</Label>
                <Field
                  type="select"
                  name="FeeCategoryId"
                  defaultValue="FeeCategoryId"
                  options={feeCategories}
                  component={SearchableSelectInput}
                  placeholder="Chọn nhóm phí"
                  validate={checkValueSelect}
                ></Field>
              </FormGroup> */}

          <FormGroup className="submitSection">
            <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </React.Fragment>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: { FeeTypes: [], OldFeeTypes: [] }
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    change
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'MoveFeeGroupForm'
  })(ConfirmMoveForm)
);

import React from 'react';
import { connect } from 'react-redux';
import { Button, Form, FormGroup } from 'reactstrap';
import { isNullOrEmpty } from 'commons/utils';
import { FieldArray, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';

import ContainerGroup from './ContSerialGroups';

class CreateContSerialNoForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    const { pristine, submitting, invalid, handleCloseModal, contCategories } = this.props;
    return (
      <OverlayWrapper active={this.props.loading}>
        <Form>
          <FieldArray component={ContainerGroup} contCategories={contCategories} name="ContainerForm" />
          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              disabled={submitting || pristine || invalid}
              color="success"
              onClick={this.props.handleSubmit(this.props.onHandleSubmit)}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </OverlayWrapper>
    );
  }
}

function validate(values) {
  const errors = {};

  return errors;
}
const createContainers = (values) => {
  const consignmentContainer = values?.containerDefault?.ConsignmentContainer ?? [];
  const billBookingNo = values?.containerDefault?.BillBookingNo ?? null;
  let containers = [];
  if (!isNullOrEmpty(consignmentContainer)) {
    consignmentContainer.forEach((el) => {
      if (!isNullOrEmpty(el?.ContQuantity) && !isNullOrEmpty(el?.ContCategoryId) && el?.ContCategoryId?.Id) {
        for (let i = 0; i < el.ContQuantity; i++) {
          containers.push({
            ContCategoryId: el?.ContCategoryId?.Id,
            ContSerialNo: null,
            BillBookingNo: billBookingNo,
            SealNo: null
          });
        }
      }
    });
  } else {
    containers.push({});
  }
  return containers;
};
const mapStateToProps = (state, props) => {
  return {
    initialValues: { ContainerForm: createContainers(props) }
  };
};

export default connect(
  mapStateToProps,
  {}
)(
  reduxForm({
    form: 'CreateContSerialNoForm',
    validate
  })(CreateContSerialNoForm)
);

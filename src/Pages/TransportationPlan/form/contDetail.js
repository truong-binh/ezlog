import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetStatusInfoOfCont } from 'actions/statusinfo';
import { normalizeInputToReadableString } from 'commons/MathUtils';
// import SearchableSelectInput from '../../../views/FormComponent/SearchableSelectInput';
import { maxLength, required } from 'commons/ValidateType';
import { CONT_STATUS_IS_SOLD_ID } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/CustomInput/ValidateField';

let date = new Date();
const NOT_DELIVERY_YET_STATUS = 23;
const SOLD_STATUS = 37;
const max14 = maxLength(14);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      contStatus: [],
      isDisableUnitPriceFee: true
    };
  }

  componentDidMount() {
    // this.props.getStatusInfoOfCont()
    const ContStatusId = this.props.initialValues.ContStatusId;
    const isContSold = ContStatusId === CONT_STATUS_IS_SOLD_ID;
    if (isContSold) this.setState({ isDisableUnitPriceFee: false });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // console.log("statusinfo: ", nextProps);
    // cont
    let isStatusContEmpty =
      nextProps.statusInfoState !== undefined && nextProps.statusInfoState.statusInfoCont !== undefined ? false : true;
    let contStatus = isStatusContEmpty ? [] : nextProps.statusInfoState.statusInfoCont.data;
    const ContStatusId = this.props.initialValues.ContStatusId;
    //If it has been or is being shipped, it will not be sold
    if (ContStatusId > NOT_DELIVERY_YET_STATUS && ContStatusId !== SOLD_STATUS) {
      contStatus = contStatus.filter((item) => item.Id !== SOLD_STATUS);
    }
    //If it's sold, it can only be updated to not yet shipped
    else if (ContStatusId === SOLD_STATUS) {
      contStatus = contStatus.filter((item) => item.Id <= NOT_DELIVERY_YET_STATUS || item.Id === SOLD_STATUS);
    }
    contStatus.map((e) => {
      e.value = e.Id;
      e.label = e.StatusName;
      return e;
    });

    this.setState({
      contStatus: contStatus
    });
  }

  onChangeStatus(item) {
    const value = item.target.value;
    if (value == CONT_STATUS_IS_SOLD_ID) {
      this.setState({ isDisableUnitPriceFee: false });
    } else {
      this.setState({ isDisableUnitPriceFee: true });
      this.props.change('PurchasePrice', null);
      this.props.change('SellingPrice', null);
    }
  }

  render() {
    const { onHandleSubmit, submitting, pristine, invalid, handleCloseModal } = this.props;

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label>
                Trạng thái cont hàng <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                component={SelectInput}
                name="ContStatusId"
                placeholder="Chọn trạng thái"
                type="select"
                validate={[required]}
                options={this.state.contStatus}
                onChange={(value) => this.onChangeStatus(value)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label>Ngày trả vỏ</Label>
              <Field component={renderField} name="ContainerReturnDate" placeholder="Chọn ngày trả vỏ" type="date" />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="PurchasePrice">Đơn giá mua (VNĐ)</Label>
              <Field
                name="PurchasePrice"
                type="text"
                component={renderField}
                validate={[max14]}
                label="Nhập vào đơn giá mua"
                normalize={normalizeInputToReadableString}
                disabled={this.state.isDisableUnitPriceFee}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SellingPrice">Đơn giá bán (VNĐ)</Label>
              <Field
                name="SellingPrice"
                type="text"
                component={renderField}
                validate={[max14]}
                label="Nhập vào đơn giá bán"
                normalize={normalizeInputToReadableString}
                disabled={this.state.isDisableUnitPriceFee}
              />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup className="submitSection">
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const parseDateDisplay = (value) => {
  if (value === undefined || value === null) {
    return;
  } else {
    date = value.slice(0, 10);
    return date;
  }
};

const mapStateToProps = (state, props) => {
  return {
    initialValues: {
      ...props.defaultValue,
      Id: props.defaultValue.Id,
      ContStatusId: props.defaultValue?.ContStatusId,
      ContainerReturnDate: parseDateDisplay(props.defaultValue?.ContainerReturnDate)
    },
    statusInfoState: state.statusInfoStore
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getStatusInfoOfCont: () => dispatch(actionGetStatusInfoOfCont())
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'contDetailEdit'
  })(MyForm)
);

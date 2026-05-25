import React from "react";
import { connect } from "react-redux";
import { Button, Col,Form, FormGroup, Label, Row } from "reactstrap";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  checkValueSelect,
  maxLength,
  required,
} from "commons/ValidateType";
import { Field, reduxForm } from "redux-form";
import renderField from "views/CustomInput/ValidateField";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";

import "Pages/TransportCostRealityManagement/style.css";

const max250 = maxLength(250);
const max20 = maxLength(20);

const transportTypes = [
  {
    label: "Hàng rời",
    value: 1,
  },
  {
    label: "Hàng Cont",
    value: 2,
  },
];

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isDisplayCont: false };
  }

  changeTransportType = (item) => {
    if (item) {
      if (item.value === 2) {
        this.setState({ isDisplayCont: true });
      } else {
        this.setState({ isDisplayCont: false });
        this.props.change("ContCategoryId", null);
      }
    } else {
      this.setState({ isDisplayCont: false });
      this.props.change("ContCategoryId", null);
    }
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      listContCategory,
      listCustomer,
      listRoute,
      invalid,
      defaultValue,
      modalStatus,
    } = this.props;
    const displayContEdit =
      modalStatus === "edit" ? defaultValue.TruckingTypeId : null;
    const listRouteRender =
      listRoute !== undefined && listRoute !== null ? listRoute : [];
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="RouteId">
                Tuyến đường <span style={{ color: "red" }}>*</span>
              </Label>
              <Field
                type="select"
                name="RouteId"
                defaultValue="RouteId"
                options={listRouteRender.map((e) => {
                  return {
                    value: e.Id,
                    label: e.RouteName,
                  };
                })}
                validate={checkValueSelect}
                component={SearchableSelectInput}
                placeholder="Chọn tuyến đường"
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="CustomerId">
                Khách hàng <span style={{ color: "red" }}>*</span>
              </Label>
              <Field
                type="select"
                name="CustomerId"
                defaultValue="CustomerId"
                options={listCustomer.map((e) => {
                  return {
                    value: e.Id,
                    label: e.CustomerName,
                  };
                })}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn tên khách hàng"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            {" "}
            <FormGroup>
              <Label for="TruckingTypeId">
                Hình thức hàng <span style={{ color: "red" }}>*</span>
              </Label>
              <Field
                type="select"
                name="TruckingTypeId"
                defaultValue="TruckingTypeId"
                options={transportTypes}
                component={SearchableSelectInput}
                placeholder="Chọn hình thức vận chuyển hàng"
                onChange={this.changeTransportType}
                validate={checkValueSelect}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          {this.state.isDisplayCont || displayContEdit === 2 ? (
            <React.Fragment>
              <Col md={6}>
                <FormGroup>
                  <Label for="ContCategoryId1">
                    Loại Cont 1 <span style={{ color: "red" }}>*</span>
                </Label>
                  <Field
                    type="select"
                    name="ContCategoryId1"
                    defaultValue="ContCategoryId1"
                    options={listContCategory.map((e) => {
                      return {
                        value: e.Id,
                        label: e.Abbr,
                      };
                    })}
                    component={SearchableSelectInput}
                    validate={checkValueSelect}
                    placeholder="Chọn loại Cont 1"
                  ></Field>
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="ContCategoryId2">
                    Loại Cont 2
                </Label>
                  <Field
                    type="select"
                    name="ContCategoryId2"
                    defaultValue="ContCategoryId2"
                    options={listContCategory.map((e) => {
                      return {
                        value: e.Id,
                        label: e.Abbr,
                      };
                    })}
                    component={SearchableSelectInput}
                    placeholder="Chọn loại Cont 2"
                  ></Field>
                </FormGroup>
              </Col>
            </React.Fragment>
          ) : null}
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="UnitPrice">
                Đơn giá (VNĐ) <span style={{ color: "red" }}>*</span>
              </Label>
              <Field
                name="UnitPrice"
                type="text"
                component={renderField}
                validate={[required, max20]}
                label="Nhập vào đơn giá"
                normalize={(value) => {
                  const valueWithoutComma = value.replaceAll(/(,|\D)/g, "");
                  const number =
                    valueWithoutComma !== "" ? parseInt(valueWithoutComma) : "";
                  const formatedNumber = formatNumberToReadableString(number);
                  return formatedNumber;
                }}
              />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field
            name="Note"
            type="textarea"
            validate={[max250]}
            component={renderField}
            label="Nhập vào ghi chú"
          />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right ml-2"
            color="secondary"
            onClick={() => handleCloseModal()}
          >
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  const listTransportFeeContCategory =
    props.defaultValue && props.defaultValue.ListTransportFeeContCategory
      ? props.defaultValue.ListTransportFeeContCategory
      : null;
  const ContCategoryId2 =
    listTransportFeeContCategory && listTransportFeeContCategory[1]
      && listTransportFeeContCategory[1].ContCategoryId
      ? listTransportFeeContCategory[1].ContCategoryId
      : null;
  const ContCategoryId1 = listTransportFeeContCategory && listTransportFeeContCategory[0]
    && listTransportFeeContCategory[0].ContCategoryId
    ? listTransportFeeContCategory[0].ContCategoryId
    : null;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      ContCategoryId1: ContCategoryId1,
      ContCategoryId2: ContCategoryId2,
    },
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: "transportRealityManagement",
  })(MyForm)
);

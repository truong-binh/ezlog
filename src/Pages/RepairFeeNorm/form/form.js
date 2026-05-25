import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { formatNumberToReadableString, roundNumber } from 'commons/MathUtils';
import { convertMapToList } from 'commons/NormFormulaUtils';
import { getValue } from 'commons/SelectUtils';
import { getTimeString, initDateStringForInput, retrieveFormValues } from 'commons/utils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import httpClient from 'HttpClient';
import { Field, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import 'Pages/RepairFeeNorm/style.css';

const max250 = maxLength(250);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isFetchNorm: false };
    this.timeout = null;
  }

  changeRoute = (item) => {
    const distance = item?.Distance ?? null;
    this.props.change('Distance', distance);
  };

  changeCar = (item) => {
    const driver = item?.EmployeeId ?? null;
    this.props.change('EmployeeId', driver);
  };

  componentDidUpdate(prevProps, prevState) {
    setTimeout(() => {
      this.calculateNorm(prevProps);
    }, 1000);
  }

  calculateNorm(pre) {
    // const nextRoute = getValue(this.props?.formData?.RouteId);
    const nextCar = getValue(this.props?.formData?.TractorTrailerId);

    // const currentRoute = getValue(pre?.formData?.RouteId);
    const currentCar = getValue(pre?.formData?.TractorTrailerId);
    // const isChangeRoute = nextRoute !== currentRoute;
    const isChangeCar = nextCar !== currentCar;
    if (isChangeCar && this.props.initialized && pre.initialized) {
      const params = {
        // route: nextRoute,
        tractorTrailerId: nextCar,
        weight: 0
      };
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => {
        this.setState({ isFetchNorm: true });
        this.trackignNorm(params);
      }, 1000);
    }
  }

  trackignNorm(params) {
    this.calculateOilNorm(params);
  }

  createInputParams(params) {
    const inputParams = {
      ...params
    };
    return inputParams;
  }

  calculateOilNorm(params) {
    const settingField = {
      Car: { RequirementValue: true },
      Weight: { RequirementValue: true }
    };
    const inputParams = this.createInputParams(params);
    const convertedInputParams = convertMapToList(inputParams, settingField);
    const OIL_NORM_URL = '/standard/CalculateStandardOil';

    httpClient
      .post(OIL_NORM_URL, convertedInputParams)
      .then((res) => {
        const { OilNorm, AdditionalOil } = res?.data?.data;
        const distance = this.props?.formData?.Distance ?? 0;
        const oilValue = OilNorm ?? 0;
        const additionalOilValue = AdditionalOil ?? 0;
        const oilResult = distance * (oilValue + additionalOilValue) * 2;
        this.props.change('StandardOil', roundNumber(oilResult));
        this.props.change('OilNorm', OilNorm);
        this.setState({ isFetchNorm: false });
      })
      .catch(() => {
        this.setState({ isFetchNorm: false });
        this.props.change('StandardOil', 0);
        this.props.change('OilNorm', 0);
      });
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, listCar, listRoute, invalid, drivers } = this.props;
    const isLoading = this.state.isFetchNorm;
    return (
      <OverlayWrapper active={isLoading}>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
          <Row>
            <Col>
              <FormGroup>
                <Label for="RouteId">
                  Tuyến đường <span style={{ color: 'red' }}>*</span>{' '}
                </Label>
                <Field
                  type="select"
                  name="RouteId"
                  defaultValue="RouteId"
                  options={listRoute}
                  component={SearchableSelectInput}
                  validate={checkValueSelect}
                  placeholder="Chọn tuyến đường"
                  onChange={this.changeRoute}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="DepartureDate">
                  Ngày sửa <span style={{ color: 'red' }}>*</span>{' '}
                </Label>
                <Field name="DepartureDate" type="date" component={renderField} validate={[required]} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="TractorTrailerId">
                  Số xe <span style={{ color: 'red' }}>*</span>{' '}
                </Label>
                <Field
                  type="select"
                  name="TractorTrailerId"
                  defaultValue="TractorTrailerId"
                  options={listCar}
                  component={SearchableSelectInput}
                  validate={checkValueSelect}
                  placeholder="Chọn số xe"
                  onChange={this.changeCar}
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="EmployeeId">
                  Lái xe <span style={{ color: 'red' }}>*</span>{' '}
                </Label>
                <Field
                  type="select"
                  name="EmployeeId"
                  options={drivers}
                  component={SearchableSelectInput}
                  validate={checkValueSelect}
                  placeholder="Chọn lái xe"
                ></Field>
              </FormGroup>
            </Col>
          </Row>

          <Row>
            <Col>
              <FormGroup>
                <Label for="Distance">Khoảng cách</Label>
                <Field name="Distance" type="text" component={renderField} disabled />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="StandardOil">Định mức dầu (l)</Label>
                <Field
                  name="StandardOil"
                  type="text"
                  component={renderField}
                  normalize={(value) => formatNumberToReadableString(value)}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="StartTime">
                  Giờ vào <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field name="StartTime" type="time" component={renderField} validate={required} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="EndTime">
                  Giờ ra <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field name="EndTime" type="time" component={renderField} validate={required} />
              </FormGroup>
            </Col>
          </Row>

          <FormGroup>
            <Label for="Note">Ghi chú</Label>
            <Field name="Note" type="textarea" component={renderField} validate={[max250]} label="Nhập vào ghi chú" />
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
            <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </OverlayWrapper>
    );
  }
}

const mapDispatchToProps = (dispatch) => {
  return {};
};

const mapStateToProps = (state, props) => {
  const formValues = retrieveFormValues(state, 'repairFeeNorm');
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      DepartureDate: initDateStringForInput(props?.defaultValue?.DepartureDate),
      StartTime: getTimeString(props?.defaultValue?.StartTime),
      EndTime: getTimeString(props?.defaultValue?.EndTime),
      Distance: props?.defaultValue?.Route?.Distance ?? 0
    },
    formData: formValues
  };
};

function validate(values) {
  const errors = {};

  return errors;
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'repairFeeNorm',
    validate
  })(MyForm)
);

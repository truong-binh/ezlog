import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
// import { formatedNumber } from "../../../commons/formatedNumber";
import { getTypeRomooc } from 'actions/mooc';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import {
  maxLength,
  required
  // checkValueSelect,
} from 'commons/ValidateType';
import { validateField } from 'commons/ValidateUtils';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';

const max100 = maxLength(100);
const max12 = maxLength(12);

class MoocManagerFormEdit extends Component {
  //   constructor(props) {
  //     super(props);

  //   }

  componentDidMount() {
    this.props.getTypeRomooc();
  }
  ChangeWeight = (e, field) => {
    const { SemiLoad, PreGoodsWeight, GoodsWeight } = this.props.formData;
    let dataWeight = { SemiLoad, PreGoodsWeight, GoodsWeight };
    dataWeight[field] = e.target.value;
    Object.keys(dataWeight).forEach((fieldName) => {
      dataWeight[fieldName] = convertToNumber(dataWeight[fieldName]);
    });
    const PreOverallWeight = dataWeight.SemiLoad + dataWeight.PreGoodsWeight;
    const OverallWeight = dataWeight.SemiLoad + dataWeight.GoodsWeight;
    this.props.change('PreOverallWeight', formatNumberToReadableString(PreOverallWeight));
    this.props.change('OverallWeight', formatNumberToReadableString(OverallWeight));
  };
  render() {
    const { handleSubmit, pristine, submitting, onHandleSubmit, handleCloseModal, typeMooc, invalid } = this.props;
    const typeMoocs = typeMooc !== undefined && typeMooc.data !== undefined ? typeMooc.data : [];
    return (
      <div>
        <Form onSubmit={handleSubmit(onHandleSubmit)}>
          <Row>
            <Col>
              <FormGroup>
                <Label for="moocNumber">
                  Số mooc <span style={{ color: 'red' }}> *</span>
                </Label>
                <Field
                  type="text"
                  name="SemiTrailerNo"
                  component={renderField}
                  validate={[required, max100]}
                  label="Nhập số Mooc"
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="">
                  Số đăng kí <span style={{ color: 'red' }}> *</span>{' '}
                </Label>
                <Field
                  type="text"
                  name="RegistrationNo"
                  component={renderField}
                  validate={[required, max100]}
                  label="Nhập số đăng kí"
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="registrationDeadline">Hạn đăng kiểm</Label>
                <Field type="date" name="RegistryExpirationDate" component={renderField} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="CirculationExpirationDate">Hạn lưu hành</Label>
                <Field type="date" name="CirculationExpirationDate" component={renderField} />
              </FormGroup>
            </Col>
          </Row>
          {/*<Row>
            <Col>
              <FormGroup>
                <Label for="RoadCharge">Phí đường bộ</Label>
                <Field
                  type="text"
                  name="RoadCharge"
                  label="Nhập phí đường bộ (VNĐ)"
                  component={renderField}
                  validate={[max20]}
                  format={(value) => formatedNumber(value)}
                />
              </FormGroup>
            </Col>
          </Row>*/}

          <Row>
            <Col>
              <FormGroup>
                <Label for="SemiTrailerCategoryId">Loại Rơ mooc</Label>
                <Field
                  type="select"
                  name="SemiTrailerCategoryId"
                  options={typeMoocs.map((item) => {
                    return {
                      value: item.Id,
                      label: item.SemiTrailerCategoryName
                    };
                  })}
                  component={SearchableSelectInput}
                  //   validate={checkValueSelect}
                  placeholder="Chọn loại Rơ mooc"
                ></Field>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="SemiLoad">Trọng lượng Rơ mooc (kg)</Label>
                <Field
                  type="text"
                  name="SemiLoad"
                  component={renderField}
                  label="Nhập tải trọng"
                  normalize={formatNumberToReadableString}
                  onChange={(e) => this.ChangeWeight(e, 'SemiLoad')}
                ></Field>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="TruckLoad">Khối lượng hàng CC theo TK/CP TGGT:</Label>
                <Row>
                  <Col>
                    <Field
                      type="text"
                      name="PreGoodsWeight"
                      component={renderField}
                      label="Nhập khối lượng hàng CC theo TK/CP TGGT"
                      normalize={formatNumberToReadableString}
                      onChange={(e) => this.ChangeWeight(e, 'PreGoodsWeight')}
                    ></Field>
                  </Col>
                  <span style={{ fontSize: 22 }}>/</span>
                  <Col>
                    <Field
                      type="text"
                      name="GoodsWeight"
                      component={renderField}
                      label="Nhập khối lượng hàng CC theo TK/CP TGGT"
                      normalize={formatNumberToReadableString}
                      onChange={(e) => this.ChangeWeight(e, 'GoodsWeight')}
                    ></Field>
                  </Col>
                </Row>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="TruckLoad">Khối lượng toàn bộ theo TK/CP TGGT:</Label>
                <Row>
                  <Col>
                    <Field
                      type="text"
                      name="PreOverallWeight"
                      component={renderField}
                      label="Nhập khối lượng toàn bộ theo TK/CP TGGT"
                      normalize={formatNumberToReadableString}
                    ></Field>
                  </Col>
                  <span style={{ fontSize: 22 }}>/</span>
                  <Col>
                    <Field
                      type="text"
                      name="OverallWeight"
                      component={renderField}
                      label="Nhập khối lượng toàn bộ theo TK/CP TGGT"
                      normalize={formatNumberToReadableString}
                    ></Field>
                  </Col>
                </Row>
              </FormGroup>
            </Col>
          </Row>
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
              className="submitBtn float-right"
              disabled={submitting || pristine || invalid}
              color="success"
              onClick={this.props.handleSubmit((value) =>
                this.props.onHandleSubmit({ ...value, BTN_SAVE_AND_CONTINUE })
              )}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
            </Button>
            <Button
              style={{ marginRight: '20px' }}
              className="submitBtn float-right ml-2"
              color="secondary"
              onClick={() => handleCloseModal()}
            >
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Form>
      </div>
    );
  }
}

const parseDateDisplay = (value) => {
  let date = new Date();
  if (value === undefined || value === null) {
    return;
  } else {
    date = value.slice(0, 10);
    return date;
  }
};

const mapStateToProps = (state, props) => {
  const RegistryExpirationDate =
    props.modalStatus === 'edit' ? parseDateDisplay(props.defaultValue.RegistryExpirationDate) : null;
  const CirculationExpirationDate =
    props.modalStatus === 'edit' ? parseDateDisplay(props.defaultValue.CirculationExpirationDate) : null;
  const SemiLoad = props.defaultValue?.SemiLoad ? formatNumberToReadableString(props.defaultValue.SemiLoad) : null;
  //good weight
  const GoodsWeightList = props.defaultValue?.GoodsWeight ? props.defaultValue.GoodsWeight.split('/') : null;
  const PreGoodsWeight =
    GoodsWeightList && GoodsWeightList.length ? formatNumberToReadableString(GoodsWeightList[0]) : null;
  const GoodsWeight =
    GoodsWeightList && GoodsWeightList.length ? formatNumberToReadableString(GoodsWeightList[1]) : null;
  // overall weight
  const OverallWeightList = props.defaultValue?.OverallWeight ? props.defaultValue.OverallWeight.split('/') : null;
  const PreOverallWeight =
    OverallWeightList && OverallWeightList.length ? formatNumberToReadableString(OverallWeightList[0]) : null;
  const OverallWeight =
    OverallWeightList && OverallWeightList.length ? formatNumberToReadableString(OverallWeightList[1]) : null;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      RegistryExpirationDate: RegistryExpirationDate,
      CirculationExpirationDate: CirculationExpirationDate,
      PreGoodsWeight,
      GoodsWeight,
      PreOverallWeight,
      OverallWeight,
      SemiLoad
    },
    typeMooc: state.moocStore.typeMooc,
    formData: retrieveFormValues(state, 'MoocManagerFormEdit')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getTypeRomooc: () => dispatch(getTypeRomooc())
  };
};
function validate(values) {
  const errors = {};
  if (values.PreGoodsWeight || values.GoodsWeight) {
    validateField(values, 'PreGoodsWeight', [max12, required], errors);
    validateField(values, 'GoodsWeight', [max12, required], errors);
  }
  if (values.PreOverallWeight || values.OverallWeight) {
    validateField(values, 'PreOverallWeight', [max12, required], errors);
    validateField(values, 'OverallWeight', [max12, required], errors);
  }
  return errors;
}
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'MoocManagerFormEdit', // a unique identifier for this form
    validate
  })(MoocManagerFormEdit)
);

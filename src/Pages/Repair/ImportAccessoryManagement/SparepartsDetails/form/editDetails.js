import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllSparePart } from 'actions/repair/sparePartsManagement';
import { actionGetAllVehicles } from 'actions/vehicleInfoManagementActions';
import { checkValueSelect, required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

class MyFormCreateUpdate extends React.Component {
  constructor(props) {
    super(props);
  }

  componentDidMount() {
    this.props.getAllVehicles();
    this.props.getAllSparepart();
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="PlateNo">
                Số xe <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="PlateNo"
                options={this.props.listAllCar.map((item) => {
                  return {
                    ...item,
                    label: `${item.PrePlateNo} - ${item.PlateNo}`,
                    value: item.Id
                  };
                })}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn xe"
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="UseTime">
                Thời gian sử dụng<span style={{ color: 'red' }}>*</span>
              </Label>
              <Field name="UseTime" type="text" component={renderField} label="Nhập vào thời gian sử dụng" />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="StartDate">
                Ngày bắt đầu <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field name="StartDate" type="date" component={renderField} validate={required} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="FinishDate">
                Ngày kết thúc <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field name="FinishDate" type="date" component={renderField} validate={required} />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Position">
                Vị trí lắp<span style={{ color: 'red' }}>*</span>
              </Label>
              <Field name="Position" type="text" component={renderField} label="Nhập vào vị trí lắp" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Status">
                Tình trạng<span style={{ color: 'red' }}>*</span>
              </Label>
              <Field name="Status" type="text" component={renderField} label="Nhập vào tình trạng" />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Reason">Lý do thay thế</Label>
              <Field name="Reason" type="textarea" component={renderField} label="Nhập lý do thay thế" />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="InputKm">
                Số km thay vào <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field name="InputKm" type="number" component={renderField} label="Nhập số km thay vào" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="OutputKm">
                Số km tháo ra <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field name="OutputKm" type="number" component={renderField} label="Nhập số km tháo ra" />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="UseKm">
                Số km chạy<span style={{ color: 'red' }}>*</span>
              </Label>
              <Field name="UseKm" type="number" component={renderField} label="Nhập số km chạy" />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right ml-2"
            type="submit"
            disabled={submitting || pristine}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="submitBtn float-right " color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    initialValues: {
      Status: 1
    },
    listAllCar: state.vehicleInfoStore.allData.data,
    listSparepart: state.SparePartStore.allData.data.data
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllVehicles: () => dispatch(actionGetAllVehicles()),
    getAllSparepart: () => dispatch(actionGetAllSparePart())
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateSparepartsHistory'
  })(MyFormCreateUpdate)
);

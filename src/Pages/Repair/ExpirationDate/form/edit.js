import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetAllDepartment, actionGetVehicleByDepartment } from 'actions/departmentInfo';
import { getOldSerialNo } from 'actions/repair/expirationDate';
import { actionGetAllSparePart } from 'actions/repair/sparePartsManagement';
import { retrieveFormValues } from 'commons/utils';
import {
  checkValueSelect, maxLength, required
} from 'commons/ValidateType';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const max100 = maxLength(100);
const statusData = [
  {
    label: 'Đang hoạt động',
    value: true
  },
  {
    label: 'Hoàn thành',
    value: false
  }
];

class MyFormCreateUpdate extends React.Component {
  constructor(props) {
    super(props);
    this.state = { idCar: '', isRequireSerialNo: false };
  }

  componentDidMount() {
    this.props.getAllSparePart();
    this.props.actionGetAllDepartment();
    if (this.props.modalStatus === 'edit') {
      const { defaultValue } = this.props;
      this.props.getVehicleByDepartment(defaultValue.TractorTrailer.DepartmentId);
      this.props.getOldSerialNo(defaultValue.TractorTrailerId, defaultValue.SparePartId);
    }
  }

  changeDepartment = (item) => {
    if (item) {
      this.props.getVehicleByDepartment(item.value);
    } else {
      this.props.change('TractorTrailerId', null);
    }
  };

  changeCar = (item) => {
    if (item) {
      this.setState({ idCar: item.value });
    } else {
      this.setState({ idCar: '' });
      this.props.change('OldSerialNo', null);
    }
  };

  changeSparePart = (item) => {
    const { modalStatus } = this.props;
    if (modalStatus === 'edit') {
      let { TractorTrailerId } = this.props.defaultValue;
      if (item) {
        this.props.getOldSerialNo(TractorTrailerId, item.value);
      } else {
        this.props.change('OldSerialNo', null);
      }
    } else {
      let { idCar } = this.state;
      if (item && idCar !== '') {
        this.props.getOldSerialNo(parseInt(idCar), item.value);
      } else {
        this.props.change('OldSerialNo', null);
      }
    }
  };

  changeOldSerial = (item) => {
    if (item !== null && item !== undefined && item !== '') {
      this.setState({ isRequireSerialNo: true });
    } else {
      this.setState({ isRequireSerialNo: false });
    }
  };

  onChangeReplacementExpirationDate = (event) => {
    const value = event.target.value;
    const { IsUsed } = this.props.formData;
    const isUsed = IsUsed && moment(value) >= moment();
    this.props.change('IsUsed', isUsed);
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      dataSparePart,
      dataDepartment,
      vehicleByDepartment,
      oldSerialNos,
      modalStatus
    } = this.props;

    const dataSparePartData =
      dataSparePart && dataSparePart.data
        ? dataSparePart.data.data.map((el) => {
            return {
              value: el.Id,
              label: el.SparePartName
            };
          })
        : [];

    const departmentDatas = dataDepartment
      ? dataDepartment.map((el) => {
          return {
            value: el.Id,
            label: el.DepartmentName
          };
        })
      : [];

    const vehicleByDepartmentData = vehicleByDepartment
      ? vehicleByDepartment.map((el) => {
          return {
            value: el.Id,
            label: el.PrePlateNo + '-' + el.PlateNo
          };
        })
      : [];

    const oldSerialNosRender = oldSerialNos
      ? oldSerialNos.map((el) => {
          return {
            value: el.SerialNo,
            label: el.SerialNo
          };
        })
      : [];
    const checkModalStatus = modalStatus === 'edit';
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Department">
                Phòng ban <span className="text-danger">*</span>
              </Label>
              <Field
                type="select"
                name="Department"
                options={departmentDatas}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn phòng ban"
                onChange={this.changeDepartment}
                // props={{ isDisable: disableEmployees }}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TractorTrailerId">
                Số xe <span className="text-danger">*</span>
              </Label>
              <Field
                type="select"
                name="TractorTrailerId"
                options={vehicleByDepartmentData}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn số xe"
                onChange={this.changeCar}
                // props={{ isDisable: disableEmployees }}
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="WarningName">
                Nội dung cảnh báo <span className="text-danger">*</span>
              </Label>
              <Field
                type="text"
                name="WarningName"
                component={renderField}
                validate={[required, max100]}
                label="Nhập nội dung cảnh báo"
                onChange={this.changeSparePart}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ReplacementExpirationDate">
                Ngày quá hạn <span className="text-danger">*</span>
              </Label>
              <Field
                name="ReplacementExpirationDate"
                type="date"
                component={renderField}
                validate={[required]}
                onChange={this.onChangeReplacementExpirationDate}
              />
            </FormGroup>
          </Col>
        </Row>
        {checkModalStatus ? (
          <Row>
            <Col>
              <FormGroup>
                <Label for="IsUsed">Trạng thái</Label>
                <Field
                  type="select"
                  name="IsUsed"
                  options={statusData}
                  component={SearchableSelectInput}
                  placeholder="Chọn trạng thái"
                ></Field>
              </FormGroup>
            </Col>
          </Row>
        ) : null}

        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field name="Note" type="textarea" component={renderField} validate={[max100]} label="Nhập vào ghi chú" />
        </FormGroup>

        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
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
  const { modalStatus, defaultValue } = props;
  const Department = modalStatus === 'edit' ? defaultValue.TractorTrailer?.DepartmentId ?? null : null;
  const ReplacementExpirationDate =
    modalStatus === 'edit' ? parseDateDisplay(defaultValue.ReplacementExpirationDate) : null;
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      Department: Department,
      ReplacementExpirationDate: ReplacementExpirationDate,
      IsUsed: props.defaultValue?.IsUsed && moment(props.defaultValue?.ReplacementExpirationDate) >= moment()
    },
    dataSparePart: state.SparePartStore.allData,
    dataDepartment: state.departmentStore.allData,
    vehicleByDepartment: state.departmentStore.vehicleByDepartmentId,
    oldSerialNos: state.expirationDateReducers.oldSerialNos,
    formData: retrieveFormValues(state, 'ExpirationDateForm')
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getAllSparePart: () => dispatch(actionGetAllSparePart()),
    // getAllVehicles: () => dispatch(actionGetAllVehicles()),
    actionGetAllDepartment: () => dispatch(actionGetAllDepartment()),
    getVehicleByDepartment: (id) => dispatch(actionGetVehicleByDepartment(id)),
    getOldSerialNo: (carId, id) => dispatch(getOldSerialNo(carId, id))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'ExpirationDateForm'
  })(MyFormCreateUpdate)
);

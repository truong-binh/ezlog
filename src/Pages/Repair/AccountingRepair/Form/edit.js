import React from 'react';
import { connect } from 'react-redux';
import { Button, Col,Form, FormGroup, Label, Row } from 'reactstrap';
import { actiongetEmployeesRepair } from 'actions/repair/repairManagement';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const max20 = maxLength(20);
const max12 = maxLength(12);
const max255 = maxLength(255);

class MyFormCreateUpdate extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {},
      value: '',
      allSparePart: [],
      allVehicles: [],
      isCheck: false,
      vehicleByDepartmentId: [],
      DepartmentId: '',
      isRequire: false
    };
  }

  onHandleChangeInput = (e) => {
    let formData = { ...this.state.formData };

    formData.content = e.target.value;
    this.setState({
      formData: { ...formData }
    });
  };

  componentDidMount = () => {
    this.props.actiongetEmployeesRepair();
    // if (this.props.modalStatus === "edit") {
    //   let { DepartmentId } = this.props.defaultValue.TractorTrailer;
    //   this.props.getVehicleByDepartment(DepartmentId);
    //   this.setState({
    //     DepartmentId: this.props.defaultValue.TractorTrailer.DepartmentId,
    //   });
    // }
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isSparePartEmpty = nextProps !== undefined && nextProps.dataSparePart !== undefined ? false : true;
    let allSparePart = isSparePartEmpty ? [] : nextProps.dataSparePart.data.data;

    let isVehicleEmpty = nextProps !== undefined && nextProps.dataVehicles !== undefined ? false : true;
    let allVehicles = isVehicleEmpty ? [] : nextProps.dataVehicles.data;

    allSparePart.map((e) => {
      e.value = e.Id;
      e.label = e.SparePartName;
      return e;
    });

    allVehicles.map((e) => {
      let licensePlates = e.PrePlateNo + '-' + e.PlateNo;
      e.value = e.Id;
      e.label = licensePlates;
      return e;
    });

    this.setState({
      allSparePart: allSparePart,
      allVehicles: allVehicles
    });
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmitCreate, employees } = this.props;
    let listemployees =
      employees && employees.data
        ? employees.data.map((el) => {
            return {
              value: el.Id,
              label: el.FirstName + ' ' + el.LastName
            };
          })
        : [];

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmitCreate)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="AdvancePaymentCode">
                Mã tạm ứng <span className="text-danger"> * </span>
              </Label>
              <Field
                name="AdvancePaymentCode"
                type="text"
                component={renderField}
                validate={[max20, required]}
                label="Nhập mã tạm ứng"
                // disabled={this.props.modalStatus === "editForm" ? true : false}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="EmployeeId">
                Người tạm ứng <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="EmployeeId"
                options={listemployees}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn người tạm ứng"
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="TotalAmount">
                Tiền tạm ứng <span className="text-danger"> * </span>
              </Label>
              <Field
                name="TotalAmount"
                type="text"
                component={renderField}
                validate={[max12, required]}
                label="Nhập tiền tạm ứng"
                normalize={(value) => {
                  const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                  const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                  const formatedNumber = formatNumberToReadableString(number);
                  return formatedNumber;
                }}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="AdvancePaymentDate">
                Ngày tạm ứng <span className="text-danger"> * </span>
              </Label>
              <Field name="AdvancePaymentDate" type="date" validate={required} component={renderField} />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field
            name="Note"
            type="textarea"
            component={renderField}
            validate={[max255]}
            label="Nhập nội dung ghi chú"
            // disabled={this.props.modalStatus === "editForm" ? true : false}
          />
        </FormGroup>
        {/* footer */}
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

// const formatDate = () => {
//   var d = new Date(),
//     month = "" + (d.getMonth() + 1),
//     day = "" + d.getDate(),
//     year = d.getFullYear();

//   if (month.length < 2) month = "0" + month;
//   if (day.length < 2) day = "0" + day;

//   return "NTC" + year + month + day + " - " + Math.floor(Math.random() * 101);
// };

const mapStateToProps = (state, props) => {
  const AdvancePaymentDate =
    props.modalStatus === 'editForm' ? parseDateDisplay(props.defaultValue.AdvancePaymentDate) : null;

  //   const RepairFinishDate =
  //     props.modalStatus === "edit"
  //       ? parseDateDisplay(props.defaultValue.RepairFinishDate)
  //       : null;
  //   const DepartmentId =
  //     props.modalStatus === "edit"
  //       ? props.defaultValue.TractorTrailer.DepartmentId
  //       : null;
  //   const billCode =
  //     props.modalStatus === "create" ? formatDate() : props.defaultValue.BillCode;

  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      AdvancePaymentDate: AdvancePaymentDate
    },

    employees: state.RepairStore.employees
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    actiongetEmployeesRepair: () => dispatch(actiongetEmployeesRepair())
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'accoutingRepair'
  })(MyFormCreateUpdate)
);

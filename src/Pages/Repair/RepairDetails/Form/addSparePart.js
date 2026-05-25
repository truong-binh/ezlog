import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getDataSparepartDetailPerpage, resetSparepartDetail } from 'actions/repair/sparepartDetail';
import { actionGetUnitOfSparepart } from 'actions/repair/sparePartsManagement';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import { EQUIPMENTCATEGORY_MAINTENANCE_ID } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import SelectInput from 'views/CustomInput/SelectInput';
import renderField from 'views/FormComponent/renderField';

import 'Pages/Repair/RepairDetails/styles.css';

// const SelectInput = React.lazy(() => 'views/CustomInput/SelectInput');
// const renderField = React.lazy(() => 'views/CustomInput/ValidateField');

const max100 = maxLength(100);
const UNIT_TYPE = 3;

class AddingForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      dataUnit: [],
      isDisableCheckbox: false
    };
  }

  componentDidMount = () => {
    this.props.getUnitOfSparepart(UNIT_TYPE);
    if (this.props.idForCheckbox) {
      this.props.getDataSparepartDetailPerpage('', this.props.idForCheckbox, 1, 20);
    }
  };

  componentWillUnmount() {
    this.props.resetSparepartDetail();
  }

  UNSAFE_componentWillReceiveProps = (nextProps) => {
    let isUnitEmpty = nextProps.dataUnit !== undefined && nextProps.dataUnit.data !== undefined ? false : true;
    let dataUnit = isUnitEmpty ? [] : nextProps.dataUnit.data.data;

    dataUnit.map((e) => {
      e.value = e.Id;
      e.label = e.UnitName;
      return e;
    });
    // let isDisableCheckbox = this.props.listPerPage.length ? true : false
    this.setState({
      dataUnit: dataUnit
      // isDisableCheckbox: isDisableCheckbox
    });
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, EquipmentCategory, modalStatus } = this.props;

    let { dataUnit } = this.state;
    // const isDisableCheckbox = this.props.listPerPage.length ? true : false;
    const disableCheckHasDetail = modalStatus === 'edit';
    const disableField = disableCheckHasDetail;
    const EquipmentCategoryOption = EquipmentCategory
      ? EquipmentCategory.map((item) => {
          return {
            value: item.Id,
            label: item.Name
          };
        }).filter((ops) => ops.value !== EQUIPMENTCATEGORY_MAINTENANCE_ID)
      : [];
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)} id="1">
        <Row>
          <Col>
            <FormGroup>
              <Label for="EquipmentCategoryId">
                Phân loại sửa chữa <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="EquipmentCategoryId"
                options={EquipmentCategoryOption}
                component={SelectInput}
                validate={checkValueSelect}
                placeholder="Chọn phân loại sửa chữa"
                isDisable={disableField}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="unit">
                Đơn vị tính <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="Unit"
                defaultValue="Unit"
                options={dataUnit}
                component={SelectInput}
                validate={checkValueSelect}
                placeholder="Chọn đơn vị tính"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="SparePartCode">
                Mã phụ tùng <span className="text-danger"> * </span>
              </Label>
              <Field
                name="SparePartCode"
                type="text"
                component={renderField}
                validate={[required, max100]}
                label="Nhập mã phụ tùng"
                disabled={disableField}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SparePartName">
                Tên phụ tùng <span className="text-danger"> * </span>
              </Label>
              <Field
                name="SparePartName"
                type="text"
                component={renderField}
                validate={[required, max100]}
                label="Nhập tên phụ tùng"
              />
            </FormGroup>
          </Col>
        </Row>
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

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue
    },
    dataUnit: state.SparePartStore.dataUnit,
    listPerPage: state.sparepartDetailStore.listPerPage
  };
};

export const mapDispatchToProps = (dispatch) => {
  return {
    getUnitOfSparepart: (id) => dispatch(actionGetUnitOfSparepart(id)),
    getDataSparepartDetailPerpage: (value, id, pageNo, pageSize) =>
      dispatch(getDataSparepartDetailPerpage(value, id, pageNo, pageSize)),
    resetSparepartDetail: (...params) => dispatch(resetSparepartDetail(...params))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'AddingSparePartForm'
  })(AddingForm)
);

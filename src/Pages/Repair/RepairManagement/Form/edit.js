import React from "react";
import { connect } from "react-redux";
import { Button, Col,Form, FormGroup, Label, Row } from "reactstrap";
import { actionGetAllSparePart } from "actions/repair/sparePartsManagement";
import { actionGetAllVehicles } from "actions/vehicleInfoManagementActions";
import {
    checkValueSelect,
    maxLength
} from "commons/ValidateType";
import { Field, reduxForm } from "redux-form";
import SelectInput from "views/CustomInput/SelectInput";
import renderField from "views/CustomInput/ValidateField";

const max250 = maxLength(250);
const max20 = maxLength(20);

class MyForm extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            formData: {},
            value: '',
            allSparePart: [],
            allVehicles: []
        };
    }

    onHandleChangeInput = e => {
        let formData = { ...this.state.formData };

        formData.content = e.target.value;
        this.setState({
            formData: { ...formData }
        });
        // console.log('===== hihi', formData);
    }

    componentDidMount = () => {
        this.props.getAllSparePart();
        this.props.getAllVehicles();
    }

    UNSAFE_componentWillReceiveProps(nextProps) {
        let isSparePartEmpty = nextProps !== undefined && nextProps.dataSparePart !== undefined ? false : true;
        let allSparePart = isSparePartEmpty ? [] : nextProps.dataSparePart.data.data;

        let isVehicleEmpty = nextProps !== undefined && nextProps.dataVehicles !== undefined ? false : true;
        let allVehicles = isVehicleEmpty ? [] : nextProps.dataVehicles.data;


        allSparePart.map(e => {
            e.value = e.Id;
            e.label = e.SparePartName
            return e
        });

        allVehicles.map(e => {
            let licensePlates = e.PrePlateNo + "-" + e.PlateNo
            e.value = e.Id;
            e.label = licensePlates
            return e
        });

        this.setState({
            allSparePart: allSparePart,
            allVehicles: allVehicles
        })
    }


    render() {
        const {
            pristine,
            submitting,
            handleCloseModal,
            onHandleSubmit,
        } = this.props;
        let { allSparePart, allVehicles } = this.state;

        return (
            <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
                <Row>
                    <Col md={6}>
                        <FormGroup>
                            <Label for="RepairingContent">
                                Nội dung sửa chữa
                            </Label>
                            <Field
                                name="RepairingContent"
                                type="text"
                                component={renderField}
                                validate={max20}
                                label="Nhập nội dung sửa chữa"
                            />
                        </FormGroup>
                    </Col>
                    <Col md={6}>
                        <FormGroup>
                            <Label for="TractorTrailerId">Số xe</Label>
                            <Field
                                type="select"
                                name="TractorTrailerId"
                                defaultValue="RouteId"
                                options={allVehicles}
                                component={SelectInput}
                                validate={checkValueSelect}
                                placeholder="Chọn số xe"
                            ></Field>
                        </FormGroup>
                    </Col>
                </Row>
                <Row>
                    <Col>
                        <FormGroup>
                            <Label for="SparePartId">
                                Tên phụ tùng
                            </Label>
                            <Field
                                type="select"
                                name="SparePartId"
                                defaultValue="RouteId"
                                options={allSparePart}
                                component={SelectInput}
                                validate={checkValueSelect}
                                placeholder="Chọn phụ tùng"
                            ></Field>
                        </FormGroup>
                    </Col>
                    <Col>
                        <FormGroup>
                            <Label for="">
                                Số lượng
                            </Label>
                            <Field
                                name="Quantity"
                                type="text"
                                component={renderField}
                                validate={max20}
                                label="Nhập số lượng"
                            />
                        </FormGroup>
                    </Col>
                </Row>
                <Row form>
                    <Col md={6}>
                        <FormGroup>
                            <Label for="RepairDate">Ngày bắt đầu sửa
                            </Label>
                            <Field
                                name="RepairDate"
                                type="date"
                                component={renderField}
                                validate={max20}
                            />
                        </FormGroup>
                    </Col>
                    <Col md={6}>
                        <FormGroup>
                            <Label for="RepairFinishDate">Ngày kết thúc dự kiến
                            </Label>
                            <Field
                                name="RepairFinishDate"
                                type="date"
                                component={renderField}
                                validate={max20}
                            />
                        </FormGroup>
                    </Col>
                </Row>
                <Row form>
                    <Col md={6}>
                        <FormGroup>
                            <Label for="WarrantyPeriod">
                                Thời gian bảo hành
                            </Label>
                            <Field
                                name="WarrantyPeriod"
                                type="text"
                                component={renderField}
                                validate={max20}
                            />
                        </FormGroup>
                    </Col>
                    <Col md={6}>
                        <FormGroup>
                            <Label for="RepairPlace">
                                Nơi sửa chữa
                            </Label>
                            <Field
                                name="RepairPlace"
                                type="text"
                                component={renderField}
                                validate={max20}
                                label="Nhập nơi sửa chữa"
                            />
                        </FormGroup>
                    </Col>
                </Row>
                <FormGroup>
                    <Label for="Note">Ghi chú</Label>
                    <Field
                        name="Note"
                        type="textarea"
                        component={renderField}
                        validate={max250}
                        label="Nhập ghi chú"
                    />
                </FormGroup>
                {/* footer */}
                <FormGroup className="submitSection">
                    <Button
                        className="submitBtn float-right"
                        type="submit"
                        disabled={submitting || pristine}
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
    const RepairDate = props.modalStatus === "edit" ? parseDateDisplay(props.defaultValue.RepairDate) : null;
    const RepairFinishDate = props.modalStatus === "edit" ? parseDateDisplay(props.defaultValue.RepairFinishDate) : null
    return {
        ...props,
        form: undefined,
        initialValues: {
            ...props.defaultValue,
            RepairDate: RepairDate,
            RepairFinishDate: RepairFinishDate

        },
        dataSparePart: state.SparePartStore.allData,
        dataVehicles: state.vehicleInfoStore.allData
    };
};

const mapDispatchToProps = dispatch => {
    return {
        getAllSparePart: () => dispatch(actionGetAllSparePart()),
        getAllVehicles: () => dispatch(actionGetAllVehicles())
    }
}
export default connect(mapStateToProps, mapDispatchToProps)(
    reduxForm({
        form: "repairManagement",
    })(MyForm)
);

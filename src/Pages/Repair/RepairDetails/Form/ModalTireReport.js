import React, { Fragment, useEffect, useState } from "react";
import { connect, useDispatch, useSelector } from "react-redux";
import {
  Button,
  CardBody,
  Col,
  FormGroup,
  Label,
  Row,
  Table,
} from "reactstrap";
import { actionGetAllMoocs, fetchReports } from "actions";
import { getPositionTypeRepair } from "actions/repair/sparepartDetail";
import { getValue } from "commons/SelectUtils";
import { retrieveFormValues } from "commons/utils";
import _ from "lodash";
import moment from "moment";
import { Field, FieldArray, reduxForm } from "redux-form";
import renderField from "views/CustomInput/ValidateField";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";

function ModalTireReport(props) {
  const PAGE_SIZE = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;
  const { toggle, validate, invalid, Repairing, onHandleSubmit } = props;
  const dispatch = useDispatch();
  const { reports } = useSelector((state) => state.reportStore);
  const { positionTypes } = useSelector((state) => state.sparepartDetailStore);
  const [stateReports, setStateReports] = useState(reports);
  const [stateSemiTrailerNo, setStateSemiTrailerNo] = useState(reports);
  const [stateTirePosition, setStateTirePosition] = useState(reports);

  const optionsPlateNo = _.uniqBy(
    stateReports
      ?.map((item) => {
        return {
          ...item,
          value: item.TractorTrailerId,
          label:
            item.PrePlateNo || item.PlateNo
              ? item.PrePlateNo + "-" + item.PlateNo
              : "không tìm thấy xe",
        };
      })
      .filter((item) => item.TyrePositionId !== null),
    "label",
  );

  const optionsSemitrailerinfo = _.uniqBy(
    stateSemiTrailerNo
      ?.map((item) => {
        return {
          ...item,
          value: item.SemiTrailerId,
          label: item.SemiTrailerNo,
        };
      })
      .filter((item) => item.value !== null),
    "label",
  );

  const optionsTirePosition = stateTirePosition
    ?.map((item) => {
      return {
        ...item,
        value: item.TyrePositionId,
        label: item.TirePosition,
      };
    })
    .filter((item) => item.value !== null);

  const optionsNewTirePosition = positionTypes.map((item) => {
    return { ...item, value: item.Id, label: item.Name };
  });

  const handleChangeTireRemovalVehicle = (value) => {
    if (value === null) {
      setStateSemiTrailerNo(reports);
      setStateTirePosition(reports);
      return;
    }
    const newSemitrailerinfo = stateReports.filter(
      (item) =>
        item.TractorTrailerId === value.TractorTrailerId &&
        item.TyrePositionId !== null,
    );
    setStateSemiTrailerNo(newSemitrailerinfo);
    setStateTirePosition(newSemitrailerinfo);
    const ReplacementDate = moment(value.ReplacementDate);
    const RepairDate = moment(Repairing.RepairDate);
    const form = {
      ...value,
      tireRemovalVehicle: value.Id,
      PlateNos: value.TractorTrailerId,
      TirePosition: value.TyrePositionId,
      ReplacementDate: moment(value.ReplacementDate).format("YYYY-MM-DD"),
      UseTime: moment.duration(RepairDate.diff(ReplacementDate)).asDays(),
      tireRotationday: moment(RepairDate).format("YYYY-MM-DD"),
      newMountingPosition: "",
      SemiTrailerNo: value.SemiTrailerId,
    };
    for (let key in form) {
      props.change(key, form[key]);
    }
  };

  const handleChangeSemiTrailerNo = (value) => {
    if (value === null) {
      setStateSemiTrailerNo(stateSemiTrailerNo);
      setStateTirePosition(stateSemiTrailerNo);
      return;
    }
    const newSemiTrailerNo = stateSemiTrailerNo.filter(
      (item) => item.SemiTrailerNo === value.SemiTrailerNo,
    );
    setStateTirePosition(newSemiTrailerNo);
    const ReplacementDate = moment(value.ReplacementDate);
    const RepairDate = moment(Repairing.RepairDate);
    const form = {
      ...value,
      tireRemovalVehicle: value.Id,
      PlateNos: value.TractorTrailerId,
      TirePosition: value.TyrePositionId,
      ReplacementDate: moment(value.ReplacementDate).format("YYYY-MM-DD"),
      UseTime: moment.duration(RepairDate.diff(ReplacementDate)).asDays(),
      tireRotationday: moment(RepairDate).format("YYYY-MM-DD"),
      newMountingPosition: "",
      SemiTrailerNo: value.SemiTrailerId,
    };
    for (let key in form) {
      props.change(key, form[key]);
    }
  };

  const handlechangeTirePosition = (value) => {
    if (value === null) {
      return;
    }
    const ReplacementDate = moment(value.ReplacementDate);
    const RepairDate = moment(Repairing.RepairDate);
    const form = {
      ...value,
      tireRemovalVehicle: value.Id,
      PlateNos: value.TractorTrailerId,
      TirePosition: value.TyrePositionId,
      ReplacementDate: moment(value.ReplacementDate).format("YYYY-MM-DD"),
      UseTime: moment.duration(RepairDate.diff(ReplacementDate)).asDays(),
      tireRotationday: moment(RepairDate).format("YYYY-MM-DD"),
      newMountingPosition: "",
      SemiTrailerNo: value.SemiTrailerId,
    };
    for (let key in form) {
      props.change(key, form[key]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { formData } = props;
    let payload = {};
    for (let key in formData) {
      payload[key] = getValue(formData[key]);
    }
    payload = {
      RepairingId: Repairing.Id,
      IsOutSource: payload.IsOutSource === "true" ? true : false,
      OutSource: payload.IsOutSource === "true" ? true : false,
      Quantity: 1, // số lượng
      EquipmentCategoryId: payload.EquipmentCategoryId,
      PreviousTime: Number(payload.UseTime),
      RepairFee: Number(payload.tireExchangeMoney),
      PreviousPositionId: payload.TyrePositionId,
      TyrePositionId: payload.newTirePosition,
      RepairingContent: payload.note,
      SerialNo: payload.SerialNo,
      PreviousTractorTrailerId: payload.TractorTrailerId,
      PreviousSemiTrailerId: payload.SemiTrailerId,
      ProviderId: payload.ProviderId,
      SparePartDetailId: payload.SparePartDetailId,
      SparePartId: payload.SparePartId,

      // SparePartName: payload.SparePartName,
      // Origination: payload.Origination,
      // Provider: payload.Provider
      // PrevPosition: payload.SemiTrailerNo,
      // PrevPlateNo: payload.PrePlateNo.trim(),
      // PrevPrePlateNo: payload.PlateNo.trim(),
      // PrevSemiTrailerNo: payload.PrevSemiTrailerNo,
      // DepreciationBackDate:payload.DepreciationBackDate,
      // LifeSpan: payload.LifeSpan,
      // OdometerIndex: payload.OdometerIndex
    };
    onHandleSubmit(payload);
  };

  useEffect(() => {
    dispatch(actionGetAllMoocs());
    dispatch(getPositionTypeRepair());
    dispatch(fetchReports("/UsedTyreReport", 1, PAGE_SIZE)).then((res) => {
      setStateReports(res.value.data.data);
      setStateSemiTrailerNo(res.value.data.data);
      setStateTirePosition(res.value.data.data);
    });
  }, []);
  return (
    <form onSubmit={handleSubmit}>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              {" "}
              <p className="font-weight-bold m-0">
                Xe tháo lốp: <span className="text-danger"> * </span>
              </p>
            </Label>
            <Field
              onChange={handleChangeTireRemovalVehicle}
              name="PlateNos"
              label="Chọn xe..."
              component={SearchableSelectInput}
              options={optionsPlateNo}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>
              {" "}
              <p className="font-weight-bold m-0">Rơ mooc:</p>
            </Label>
            <Field
              onChange={handleChangeSemiTrailerNo}
              name="SemiTrailerNo"
              label="Chọn rơ mooc..."
              component={SearchableSelectInput}
              options={optionsSemitrailerinfo}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>
              {" "}
              <p className="font-weight-bold m-0">Tiền đảo lốp:</p>
            </Label>
            <Field
              type="number"
              name="tireExchangeMoney"
              label="Nhập giá tiền"
              component={renderField}
            />
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              <p className="font-weight-bold m-0"> Nội dung:</p>
            </Label>
            <Field name="note" label="Nhập nội dung" component={renderField} />
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>
              <p className="font-weight-bold m-0">Thông tin:</p>
            </Label>
            <div>
              <Table className="text-center align-middle" bordered>
                <thead
                  style={{
                    backgroundColor: "rgb(32, 168, 216)",
                    color: "rgb(255, 255, 255)",
                  }}
                  // className="position-sticky sticky-top zindex-dropdown align-middle"
                >
                  <tr>
                    <th style={{ width: "20%" }}>
                      Vị trí hiện tại <span className="text-danger"> * </span>
                    </th>
                    <th>Ngày lắp cũ</th>
                    <th style={{ width: "15%" }}>Số ngày đã sử dụng</th>
                    <th>Ngày đảo lốp</th>
                    <th style={{ width: "20%" }}>
                      Vị trí lắp mới <span className="text-danger"> * </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="align-middle">
                      <Field
                        onChange={handlechangeTirePosition}
                        name={`TirePosition`}
                        label="Chọn vị trí..."
                        component={SearchableSelectInput}
                        options={optionsTirePosition}
                      />
                    </td>
                    <td className="align-middle">
                      {" "}
                      <Field
                        name={`ReplacementDate`}
                        disabled
                        component={renderField}
                        type="date"
                      />
                    </td>
                    <td className="align-middle">
                      <Field
                        name={`UseTime`}
                        disabled
                        component={renderField}
                      />
                    </td>
                    <td className="align-middle">
                      <Field
                        name={`tireRotationday`}
                        disabled
                        component={renderField}
                        type="date"
                      />
                    </td>
                    <td className="align-middle">
                      <Field
                        name={`newTirePosition`}
                        label="Chọn vị trí..."
                        component={SearchableSelectInput}
                        options={optionsNewTirePosition}
                      />
                    </td>
                  </tr>
                  {/* <FieldArray name="arr" options={options} component={RenderArrayTire} /> */}
                </tbody>
              </Table>
            </div>
          </FormGroup>
        </Col>
      </Row>
      <CardBody>
        <div className="d-flex flex-row-reverse bd-highlight ">
          <Button
            type="submit"
            disabled={invalid || !validate}
            className="float-right  mt-2"
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            type="button"
            onClick={() => {
              toggle();
            }}
            className="float-right  mt-2"
            color="secondary"
          >
            <i className="fa fa-times" />
            Đóng{" "}
          </Button>
        </div>
      </CardBody>
    </form>
  );
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, "MODALTIREREPORT");
  return {
    initialValues: {},
    formData,
  };
}

const validate = (err) => {
  let error = {};
  if (!err?.TirePosition) {
    error.TirePosition = "không có lốp";
  }
  if (!err?.tireRemovalVehicle) {
    error.tireRemovalVehicle = "bạn chưa chọn xe";
  }
  if (!err?.newTirePosition) {
    error.newTirePosition = "bạn chưa chọn lốp";
  }
  return error;
};

export default connect(mapStateToProps)(
  reduxForm({
    form: "MODALTIREREPORT",
    validate,
  })(ModalTireReport),
);

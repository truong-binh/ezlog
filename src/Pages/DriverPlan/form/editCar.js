import React, { Fragment, useEffect, useState } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import { actionFiltersCarByDepartment, fetchDispathedDriverPlans } from 'actions';
import { Avatar, Card, Col as ColAntd, Empty, Image, Popconfirm, Row as RowAntd, Space, Spin, Typography } from 'antd';
import { reselectGetOptions } from 'commons/selectorUtils';
import { getObject, getValue, normalizeToOptions } from 'commons/SelectUtils';
import { combinePlateNo, formmatDateToYYYYMMDD, isNull, isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import httpClient from 'HttpClient';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
const suggestCaseTitle = {
  1: 'Xe có tần suất giao hàng cho khách hàng cao nhất',
  2: 'Xe đang có số chuyến chạy thấp nhất trong tháng',
  3: 'Xe có điểm giao hàng trong khu vực nhận hàng'
};

function EditCar({
  defaultValue,
  handleSubmitEditCar,
  onClickCloseModalEditCar,
  invalid,
  pristine,
  submitting,
  ...props
}) {
  const dispatch = useDispatch();
  const formData = useSelector((state) => retrieveFormValues(state, 'EditCar'));
  const dispatchedDriverPlans = useSelector((state) => state?.driverPlanCostStore?.dispatchedDriverPlans);
  const calculatingCategories = useSelector((state) =>
    reselectGetOptions((state) => state.commonStore?.calculatingCategories ?? [])(state, 'Name')
  );
  const isLoading = useSelector((state) => state.driverPlanStore.isLoading);
  const transportCompanies = useSelector((state) =>
    state.transportCompanyStore?.transportCompany?.data.map((item) => ({
      ...item,
      value: item.Id,
      label: item.CustomerName
    }))
  );
  const departments = useSelector((state) =>
    state.departmentStore?.departmentWithTractorTrailer.map((item) => ({
      ...item,
      value: item.Id,
      label: item.DepartmentName
    }))
  );
  const vehicles = useSelector((state) =>
    normalizeToOptions(state.vehicleInfoStore?.vehiclesByDepartment?.data ?? [], (item) => combinePlateNo(item))
  );
  const moocs = useSelector((state) => state.moocStore?.moocData?.data);
  const consignments = useSelector((state) => state.orderManagementStore?.input?.data);
  const typeMooc = useSelector((state) => state?.moocStore?.typeMooc?.data ?? []);
  const { TransportCompanyId, groupcarsID } = formData;
  const [vehiclesSuggest, setVehicleSuggest] = useState({ suggestList: [], notHaveVehicle: [] });
  const [vehiclesSuggestLoading, setVehicleSuggestLoading] = useState(false);

  const onChangeJoiningTruckingPlanId = (driverPlan) => {
    const updatingFieldValue = {
      TransportCompanyId: driverPlan?.TransportCompanyId ?? null,
      groupcarsID: driverPlan?.GroupCarsId ? driverPlan?.GroupCarsId : driverPlan?.TractorTrailerDepartmentId ?? null,
      TractorTrailerId: driverPlan?.TractorTrailerId ?? null,
      SemiTrailerId: driverPlan?.SemiTrailerId ?? null,
      TransformedSemiTrailerCategoryId: driverPlan?.TransformedSemiTrailerCategoryId ?? null
    };
    Object.keys(updatingFieldValue).forEach((field) => {
      dispatch(props.change(field, updatingFieldValue[field]));
    });
    const fetchParams = {
      transportCompanyID: updatingFieldValue?.TransportCompanyId ?? null,
      departmentsID: updatingFieldValue?.groupcarsID ?? null
    };
    dispatch(actionFiltersCarByDepartment(fetchParams));
  };

  const onChangeTransportCompany = (e) => {
    const selectedValue = getValue(e);
    props.change('groupcarsID', null);
    props.change('TractorTrailerId', null);
    props.change('JoiningTruckingPlanId', null);
    props.change('SemiTrailerId', null);

    const firstDepartment = departments[0];
    if (selectedValue) {
      if (e.IsPrimaryCompany) {
        props.change('groupcarsID', firstDepartment?.Id);
        onChangeDepartments(firstDepartment, selectedValue);
      } else {
        const fetchParams = {
          transportCompanyID: selectedValue
          //  departmentsID: selectedValue.departmentsID
        };
        dispatch(actionFiltersCarByDepartment(fetchParams));
      }
    } else {
      const fetchParams = {
        transportCompanyID: selectedValue
        //  departmentsID: selectedValue.departmentsID
      };
      dispatch(actionFiltersCarByDepartment(fetchParams));
    }
  };

  const onChangeDepartments = (department, TransportCompanyId) => {
    props.change('TractorTrailerId', null);
    props.change('JoiningTruckingPlanId', null);
    props.change('SemiTrailerId', null);
    if (isNull(department)) {
      return;
    }
    const fetchParams = {
      transportCompanyID: getValue(TransportCompanyId),
      departmentsID: getValue(department)
    };
    dispatch(actionFiltersCarByDepartment(fetchParams));
  };

  const onChangeTractorTrailer = (tractorTrailer) => {
    props.change('JoiningTruckingPlanId', null);
    if (!isNullOrEmpty(tractorTrailer)) {
      const MoocId = tractorTrailer?.MoocId ?? null;
      const moocType = tractorTrailer?.SemiTrailer?.SemiTrailerCategoryId ?? null;
      props.change('SemiTrailerId', MoocId);
      props.change('TransformedSemiTrailerCategoryId', moocType);
    }
  };

  const changeRomooc = (item) => {
    if (item) {
      const categoryId = item?.SemiTrailerCategoryId ?? null;
      props.change('TransformedSemiTrailerCategoryId', categoryId);
    } else {
      props.change('TransformedSemiTrailerCategoryId', null);
    }
  };

  const convertVehicleSuggest = (data) => {
    const suggestList = data?.filter((el) => el?.PlanNumber > 0);
    const vehicleNotAssign = data?.filter((el) => el?.PlanNumber === 0)?.map((el) => combinePlateNo(el));
    setVehicleSuggest({ suggestList, notHaveVehicle: [...vehicleNotAssign].splice(0, 5) });
  };

  const getSuggestVehicle = () => {
    setVehicleSuggestLoading(true);
    httpClient
      .get('TractorTrailerInfo/GetSuggest', {
        params: {
          departureDate: defaultValue?.DepartureDate,
          routeId: defaultValue?.RouteId,
          customerId: defaultValue?.Consignment?.CustomerId
        }
      })
      .then((res) => {
        convertVehicleSuggest(res?.data?.data ?? []);
        setVehicleSuggestLoading(false);
      })
      .catch(() => {
        setVehicleSuggestLoading(false);
      });
  };

  const onChangeVehicleSuggest = (vehicle) => {
    const transportCompanyId = vehicle?.TransportCompanyId;
    dispatch(props.change('TransportCompanyId', transportCompanyId));
    const transportCompanyItem = transportCompanies?.find((el) => el.Id === transportCompanyId);
    onChangeTransportCompany(transportCompanyItem);
    setTimeout(() => {
      if (transportCompanyId && transportCompanyId > 1) {
        dispatch(props.change('TractorTrailerId', vehicle?.Id));
        dispatch(props.change('SemiTrailerId', null));
        dispatch(props.change('TransformedSemiTrailerCategoryId', null));
      } else {
        const moocCategory = moocs?.find((el) => el.Id === vehicle?.MoocId);
        dispatch(props.change('TractorTrailerId', vehicle?.Id));
        dispatch(props.change('SemiTrailerId', vehicle?.MoocId));
        dispatch(props.change('TransformedSemiTrailerCategoryId', moocCategory?.Id ?? null));
      }
    }, 1000);
  };

  useEffect(() => {
    //chuyến ghép
    const truckingDate = defaultValue.DepartureDate
      ? formmatDateToYYYYMMDD(defaultValue.DepartureDate)
      : moment().format('YYYY-MM-DD');
    dispatch(fetchDispathedDriverPlans({ truckingDate: truckingDate }));
    // lấy ds xe
    const fetchParams = {
      transportCompanyID: TransportCompanyId ?? 1,
      departmentsID: groupcarsID ?? 1
    };
    dispatch(actionFiltersCarByDepartment(fetchParams));
    getSuggestVehicle();
  }, []);

  const selectedConsignment = getObject(defaultValue.ConsignmentId, consignments);
  const CustomerIsPrimaryCompany = selectedConsignment?.Customer?.IsPrimaryCompany ? true : false;
  const hasTransportCompanyData = !isNullOrEmpty(TransportCompanyId);
  let isInternalCompany = false;
  if (hasTransportCompanyData) {
    const transportCompany = getObject(TransportCompanyId, transportCompanies);
    isInternalCompany = !isNullOrEmpty(transportCompany) && transportCompany.IsPrimaryCompany;
  }
  return (
    <>
      <Row form>
        <Col md={4}>
          <FormGroup>
            <Label for="exampleSelect">Mã chuyến ghép</Label>
            <Field
              type="select"
              name="JoiningTruckingPlanId"
              options={dispatchedDriverPlans.map((item) => {
                const color = item.IsJoiningTruckingPlan ? '#f6c329' : '';
                return { ...item, value: item.Id, label: item.DriverPlanCode, color: color };
              })}
              onChange={onChangeJoiningTruckingPlanId}
              component={SearchableSelectInput}
              placeholder="Chọn mã chuyến ghép"
            />
          </FormGroup>
        </Col>
        <Col md={hasTransportCompanyData && isInternalCompany ? 4 : 8}>
          <FormGroup>
            <Label for="goodtype">Chủ xe</Label>
            <Field
              type="select"
              name="TransportCompanyId"
              // Không cho phép điều xe từ công ty của khách hàng
              // trừ khi khách hàng là chủ công ty sử dụng phần mềm
              options={transportCompanies.filter(
                (item) => item.Id !== defaultValue.CustomerId || CustomerIsPrimaryCompany
              )}
              component={SearchableSelectInput}
              placeholder="Chọn chủ xe"
              onChange={onChangeTransportCompany}
            ></Field>
          </FormGroup>
        </Col>
        <Col md={4}>
          {hasTransportCompanyData && isInternalCompany ? (
            <FormGroup>
              <Label for="exampleSelect">Nhóm xe</Label>
              <Field
                type="select"
                name="groupcarsID"
                options={departments}
                component={SearchableSelectInput}
                onChange={(value) => onChangeDepartments(value, TransportCompanyId)}
                placeholder="Chọn nhóm xe"
              />
            </FormGroup>
          ) : null}
        </Col>
      </Row>
      <Row form>
        <Col md={4}>
          <FormGroup>
            <Label for="customer">Xe</Label>
            <Field
              type="select"
              name="TractorTrailerId"
              options={vehicles}
              component={SearchableSelectInput}
              placeholder="Chọn xe"
              onChange={onChangeTractorTrailer}
            ></Field>
          </FormGroup>
        </Col>
        <Col md={4}>
          <FormGroup>
            <Label for="customer">Rơ mooc</Label>
            <Field
              type="select"
              name="SemiTrailerId"
              options={moocs.map((item) => ({
                ...item,
                value: item.Id,
                label: item?.SemiTrailerNo
              }))}
              component={SearchableSelectInput}
              onChange={changeRomooc}
              placeholder="Chọn rơ mooc"
            ></Field>
          </FormGroup>
        </Col>
        <Col md={4}>
          <FormGroup>
            <Label for="customer">Chọn loại Rơ mooc</Label>
            <Field
              type="select"
              name="TransformedSemiTrailerCategoryId"
              options={typeMooc.map((item) => ({ ...item, value: item.Id, label: item.SemiTrailerCategoryName }))}
              component={SearchableSelectInput}
              placeholder="Chọn loại rơ mooc"
              disabled
            ></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label for="startDate">Áp dụng cho chuyến ?</Label>
            <Field
              type="select"
              name="CalculatingCategoryId"
              options={calculatingCategories}
              component={SearchableSelectInput}
              placeholder="Chọn"
              isClearable={false}
            />
          </FormGroup>
        </Col>
      </Row>
      {/* <Card
        title="Gợi ý chọn xe dành cho bạn"
        extra={<Image preview={false} src={require('../../../assets/img/logsmaster_ai.png')} width={'10%'} />}
      >
        {vehiclesSuggestLoading ? (
          <Spin />
        ) : vehiclesSuggest?.suggestList?.length > 0 ? (
          <>
            <Space direction="vertical" style={{ width: '100%' }}>
              {vehiclesSuggest?.suggestList?.map((el, i) => {
                return (
                  <RowAntd key={i} justify={'space-between'} align={'stretch'}>
                    <h6>{suggestCaseTitle[el?.PlanNumber]}</h6>

                    <Space>
                      <h6 strong>BKS: {combinePlateNo(el)}</h6>
                      <Button color="success" onClick={() => onChangeVehicleSuggest(el)}>
                        Chọn
                      </Button>
                    </Space>
                  </RowAntd>
                );
              })}
            </Space>

            {vehiclesSuggest?.suggestList?.length <= 1 ? (
              <p>Xe chưa có chuyến vận chuyển : {vehiclesSuggest?.notHaveVehicle?.join(', ')}...</p>
            ) : null}
          </>
        ) : (
          <Empty></Empty>
        )}
      </Card> */}

      <Fragment>
        <div className="float-right">
          <Button
            className="float-right  mt-2"
            color="success"
            onClick={() => {
              handleSubmitEditCar({ ...formData, Id: defaultValue.Id });
            }}
            disabled={invalid || submitting || pristine || isLoading}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
        </div>

        <Button onClick={onClickCloseModalEditCar} className="float-right  mt-2" color="secondary">
          <i className="fa fa-times"></i>&nbsp; Đóng
        </Button>
      </Fragment>
    </>
  );
}

const mapStateToProps = (state, props) => {
  return {
    initialValues: {
      ...props.defaultValue,
      TransportCompanyId: props.defaultValue.TransportCompanyId ?? 1,
      groupcarsID:
        props.defaultValue.GroupCarsId !== null && props.defaultValue.GroupCarsId !== undefined
          ? props.defaultValue.GroupCarsId
          : props.defaultValue.TractorTrailer === undefined || props.defaultValue.TractorTrailer === null
          ? state.departmentStore?.departmentWithTractorTrailer?.length > 1 
            ? state.departmentStore.departmentWithTractorTrailer[1].Id
            : state.departmentStore?.departmentWithTractorTrailer[0]?.Id
          : props.defaultValue.TractorTrailer.DepartmentId
    }
  };
};
export default connect(mapStateToProps)(
  reduxForm({
    form: 'EditCar'
  })(EditCar)
);

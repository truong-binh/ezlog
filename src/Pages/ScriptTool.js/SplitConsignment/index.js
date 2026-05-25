import React, { useEffect, useRef, useState } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Button, Col, Form, FormGroup, Label, ModalBody, Row } from 'reactstrap';
import { actionGetAllContainers, actionGetAllCustomersByType } from 'actions';
import {
  actionGetDriverPlanByConsignmentID,
  actionSearchOrderManagementInputScriptTool,
  actionSplitConsignment
} from 'actions/ScriptTool';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { combinePlateNo, debounce, formmatDateToDDMMYYYYY, retrieveFormValues } from 'commons/utils';
import { required } from 'commons/ValidateType';
import { CUSTOMER_TYPE, PAGE_SIZE } from 'const/common';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

function SplitConsignment({ formData, invalid, validate }) {
  const dispatch = useDispatch();
  const consignmentIdRef = useRef();
  const { OrderManagementInput, Driver } = useSelector((state) => state.scriptToolStore);
  const { allCustomersByType } = useSelector((state) => state.customerStore);
  // const { containersData } = useSelector((state) => state.containerStore);
  const [listDriver, setListDriver] = useState([]);

  const getConsignment = (ConsignmentCode) => {
    const toDate = moment().format('YYYY-MM-DD');
    const fromDate = moment().add(-30, 'days').format('YYYY-MM-DD');
    const page = 1;
    const pageSize = PAGE_SIZE;
    const GoodTypeId = ''; //ORDER_MANAGEMENT_RETAIL === 'retail' ? 2 : 1;
    dispatch(
      actionSearchOrderManagementInputScriptTool({ toDate, fromDate, page, pageSize, GoodTypeId, ConsignmentCode })
    );
  };

  const onInputChangeContsignment = debounce((e) => {
    getConsignment(e);
  }, 500);

  const onSearchDriver = (value) => {
    dispatch(actionGetDriverPlanByConsignmentID(value?.Id));
    consignmentIdRef.current = value.Id;
    setListDriver([]);
  };

  const handelChangeDriver = (e, Id) => {
    const { checked } = e.target;
    if (checked) {
      const newListDriver = [...listDriver];
      newListDriver.push({ Id });
      setListDriver(newListDriver);
    } else {
      const newListDriver = listDriver.filter((item) => item.Id !== Id);
      setListDriver(newListDriver);
    }
  };
  const renderTableData = () => {
    return (
      <div style={{ overflowX: 'auto', maxHeight: '80vh', marginBottom: 10 }}>
        <table className="customers text-center" style={{ width: '100%' }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
            <tr>
              <th style={{ width: '5%', textAlign: 'center' }}>Stt</th>
              <th style={{ width: '13%', textAlign: 'center' }}>Mã điều vận</th>
              <th style={{ width: '13%', textAlign: 'center' }}>Số cont</th>
              <th style={{ width: '13%', textAlign: 'center' }}>Loại cont</th>
              <th style={{ width: '13%', textAlign: 'center' }}>Ngày đi</th>
              <th style={{ width: '13%', textAlign: 'center' }}>Ngày giao hàng</th>
              <th style={{ width: '13%', textAlign: 'center' }}>Số xe</th>
              <th style={{ width: '13%', textAlign: 'center' }}>
                Chọn chuyến <span className="text-danger"> * </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {Driver.map((item, index) => {
              return (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{item?.DriverPlanCode}</td>
                  <td>{item?.Consignment?.ConsignmentCode}</td>
                  <td>{item?.ContSerialNo1?.ContCategory?.Abbr}</td>
                  <td>{formmatDateToDDMMYYYYY(item?.TruckingDate)}</td>
                  <td>{formmatDateToDDMMYYYYY(item?.DeliveryDate)}</td>
                  <td> {combinePlateNo(item?.TractorTrailer)}</td>
                  <td>
                    <React.Fragment>
                      <div className="w-100 text-center button-action">
                        <input
                          onChange={(e) => {
                            handelChangeDriver(e, item.Id);
                          }}
                          type="checkbox"
                          name="ElectronicTicket"
                          checked={listDriver.map((item) => item.Id).includes(item.Id)}
                          style={{ width: '50%', height: 20, zIndex: 2 }}
                        ></input>
                      </div>
                    </React.Fragment>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const handleSubmit = (value) => {
    const payload = {
      ConsignmentCode: value.ConsignmentCode,
      ConsignmentId: getValue(value.ConsignmentId),
      CustomerId: getValue(value.CustomerId),
      TruckingPlans: listDriver
    };
    dispatch(actionSplitConsignment(payload))
      .then((res) => {
        onSearchDriver({ Id: consignmentIdRef.current });
        toast.info('Tách lô thành công');
      })
      .catch((err) => {
        toast.error(err?.response?.data?.message ?? 'Tách lô thất bại');
      });
  };

  useEffect(() => {
    dispatch(actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER));
    // dispatch(actionGetAllContainers());
  }, []);
  return (
    <ModalBody>
      <Form>
        <Row>
          <Col>
            <FormGroup>
              <Label>
                Mã cũ <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="ConsignmentId"
                options={normalizeToOptions(OrderManagementInput, 'ConsignmentCode')}
                component={SearchableSelectInput}
                validate={required}
                onInputChange={(e) => onInputChangeContsignment(e)}
                onChange={(value) => {
                  onSearchDriver(value);
                }}
                placeholder="Chọn mã"
                styles={{
                  menu: (provided) => ({ ...provided, zIndex: 9999 })
                }}
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label>
                Khách hàng mới<span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="CustomerId"
                options={normalizeToOptions(allCustomersByType?.data ?? [], 'CustomerName')}
                component={SearchableSelectInput}
                validate={required}
                // onInputChange={(e) => onInputChangeConts(e)}
                placeholder="Nhập mã mới"
                styles={{
                  menu: (provided) => ({ ...provided, zIndex: 9999 })
                }}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label>
                Mã mới <span className="text-danger"> * </span>
              </Label>
              <Field
                validate={required}
                name="ConsignmentCode"
                type="text"
                component={renderField}
                label="Nhập mã mới"
              />
            </FormGroup>
          </Col>
        </Row>
        {renderTableData()}
        <FormGroup className="submitSection">
          <Button
            disabled={invalid || validate || listDriver.length === 0}
            onClick={() => handleSubmit(formData)}
            className="submitBtn float-right"
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Thực hiện
          </Button>
        </FormGroup>
      </Form>
    </ModalBody>
  );
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, 'SplitConsignment');
  return {
    formData
  };
}

export default connect(mapStateToProps)(
  reduxForm({
    form: 'SplitConsignment'
  })(SplitConsignment)
);

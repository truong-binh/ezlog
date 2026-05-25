import React, { useEffect, useState } from 'react';
import { DateRangePicker } from 'react-dates';
import { useDispatch, useSelector } from 'react-redux';
import Select from 'react-select';
import { toast } from 'react-toastify';
import {
  Button,
  Col,
  Form,
  FormGroup,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  ModalBody,
  Row
} from 'reactstrap';
import { actionGetAllContainers, actionGetAllCustomersByType, actionSearchByFieldTruckingFee } from 'actions';
import { actionUpdateDiscountMoney } from 'actions/ScriptTool';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { combinePlateNo, debounce, formmatDateToDDMMYYYYY } from 'commons/utils';
import { CUSTOMER_TYPE } from 'const/common';
import moment from 'moment';

import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import './react_dates_overrides.css';

export default function Index() {
  const dispatch = useDispatch();
  const [focusedInput, setFocusedInput] = useState(null);
  const { allCustomersByType } = useSelector((state) => state.customerStore);
  const containersData = useSelector((state) => state.containerStore?.containersData?.data ?? []);
  const truckingFee = useSelector((state) => state.truckingFeeStore?.truckingFee?.data ?? []);
  const [listDriver, setListDriver] = useState([]);
  const [discountMoney, setDiscountMoney] = useState(null);
  const [searchValues, setSearchValue] = useState({
    startDate: moment(),
    endDate: moment(),
    ModeDate: 0
  });

  const onHandleDateChange = (startDate, endDate) => {
    const searchValue = {
      ...searchValues,
      startDate: startDate,
      endDate: endDate
    };
    setSearchValue(searchValue);
    onSearchTruckingFee(searchValue);
  };

  const handleChangeSelect = (value, field) => {
    const searchValue = {
      ...searchValues,
      [field]: value
    };
    setSearchValue(searchValue);
    onSearchTruckingFee(searchValue);
  };

  const getSearchParams = (searchValue) => {
    return {
      ...searchValue,
      startDate: searchValue?.startDate?.format('YYYY-MM-DD'),
      endDate: searchValue?.endDate?.format('YYYY-MM-DD'),
      PageSize: 100,
      CustomerId: getValue(searchValue?.CustomerId),
      ContAbbr: searchValue?.ContAbbr?.label
    };
  };
  const onSearchTruckingFee = (searchValue) => {
    const params = getSearchParams(searchValue);
    dispatch(actionSearchByFieldTruckingFee(params));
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

  const handleChange = debounce((event) => {
    const { name, value } = event.target;
    setDiscountMoney(value);
  }, 300);

  const getPayload = () => {
    return {
      TruckingPlanIds: listDriver,
      discountMoney: Number(discountMoney)
    };
  };

  const handleSubmit = () => {
    const payLoad = getPayload();
    dispatch(actionUpdateDiscountMoney(payLoad))
      .then((res) => {
        onSearchTruckingFee(searchValues);
        toast.info('Cập nhật chiết khấu thành công');
      })
      .catch((err) => {
        toast.error(err?.response?.data?.message ?? 'Cập nhật chiết khấu thất bại');
      });
  };

  useEffect(() => {
    dispatch(actionGetAllCustomersByType(CUSTOMER_TYPE.CUSTOMER));
    dispatch(actionGetAllContainers());
    onSearchTruckingFee(searchValues);
  }, []);

  const renderSearch = () => {
    return (
      <ModalBody>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <InputGroup>
                  <InputGroupAddon style={{ height: '36px' }} className="searchTextIcon" addonType="prepend">
                    <InputGroupText>
                      <i className="fa fa-calendar mr-2"></i> Ngày xe đi
                    </InputGroupText>
                  </InputGroupAddon>
                  <DateRangePicker
                    startDate={searchValues.startDate}
                    endDate={searchValues.endDate}
                    startDatePlaceholderText="Từ ngày"
                    endDatePlaceholderText="Đến ngày"
                    startDateId="startDate"
                    endDateId="endDate"
                    onDatesChange={({ startDate, endDate }) => {
                      onHandleDateChange(startDate, endDate);
                    }}
                    focusedInput={focusedInput}
                    onFocusChange={(focusedInput) => setFocusedInput(focusedInput)}
                    isOutsideRange={(day) => false}
                    // displayFormat={() => getDefaultBrowserDateFormatString()}
                    enableOutsideDays
                    minimumNights={0}
                  />
                </InputGroup>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup style={{ display: 'flex' }}>
                <InputGroupAddon className="searchTextIcon" addonType="prepend">
                  <InputGroupText>
                    <i className="fa fa-calendar mr-2"> </i>Khách hàng
                  </InputGroupText>
                </InputGroupAddon>
                <div style={{ width: '100%' }}>
                  <Select
                    isClearable
                    placeholder={'Chọn khách hàng'}
                    // value={state.searchValue.optionColumn}
                    onChange={(values) => handleChangeSelect(values, 'CustomerId')}
                    options={normalizeToOptions(allCustomersByType?.data ?? [], 'CustomerName')}
                    styles={{
                      menu: (provided) => ({ ...provided, zIndex: 9999 })
                    }}
                  />
                </div>
              </FormGroup>
            </Col>

            <Col>
              <FormGroup style={{ display: 'flex' }}>
                <InputGroupAddon className="searchTextIcon" addonType="prepend">
                  <InputGroupText>
                    <i className="fa fa-calendar mr-2"> </i>Loại cont
                  </InputGroupText>
                </InputGroupAddon>
                <div style={{ width: '100%' }}>
                  <Select
                    isClearable
                    placeholder={'Chọn khách hàng'}
                    onChange={(values) => handleChangeSelect(values, 'ContAbbr')}
                    options={normalizeToOptions(containersData, 'Abbr')}
                    styles={{
                      menu: (provided) => ({ ...provided, zIndex: 9999 })
                    }}
                  />
                </div>
              </FormGroup>
            </Col>

            <Col>
              <FormGroup style={{ display: 'flex' }}>
                <InputGroupAddon className="searchTextIcon" addonType="prepend">
                  <InputGroupText>
                    <i className="fa fa-calendar mr-2"> </i>
                    Chiết khấu <span className="text-danger"> * </span>
                  </InputGroupText>
                </InputGroupAddon>
                <div style={{ width: '100%' }}>
                  <Input
                    name="DiscountMoney"
                    type="number"
                    onChange={(event) => {
                      event.persist();
                      handleChange(event);
                    }}
                  />
                </div>
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </ModalBody>
    );
  };

  const renderTableData = () => {
    return (
      <div style={{ overflowX: 'auto', maxHeight: '90vh', marginBottom: 10 }}>
        <table className="customers text-center" style={{ width: '100%' }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
            <tr>
              <th style={{ width: '5%', textAlign: 'center' }}>Stt</th>
              <th style={{ width: '11%', textAlign: 'center' }}>Mã điều vận</th>
              <th style={{ width: '11%', textAlign: 'center' }}>Số cont</th>
              <th style={{ width: '11%', textAlign: 'center' }}>Loại cont</th>
              <th style={{ width: '11%', textAlign: 'center' }}>Ngày đi</th>
              <th style={{ width: '11%', textAlign: 'center' }}>Ngày giao hàng</th>
              <th style={{ width: '11%', textAlign: 'center' }}>Số xe</th>
              <th style={{ width: '11%', textAlign: 'center' }}>Chiết khấu</th>
              <th style={{ width: '11%', textAlign: 'center' }}>
                Chọn chuyến <span className="text-danger"> * </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {truckingFee.map((item, index) => {
              return (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{item.DriverPlanCode}</td>
                  <td>{item.Consignment?.ConsignmentCode}</td>
                  <td>{item?.ContSerialNo1?.ContCategory?.Abbr}</td>
                  <td>{formmatDateToDDMMYYYYY(item?.TruckingDate)}</td>
                  <td>{formmatDateToDDMMYYYYY(item?.DeliveryDate)}</td>
                  <td> {combinePlateNo(item?.TractorTrailer)}</td>
                  <td>
                    {' '}
                    {formatNumberToReadableString(item?.ListAddingFee?.find((item) => item.IsLoad)?.DiscountMoney)}
                  </td>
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

  const renderSubmit = () => {
    return (
      <FormGroup className="submitSection">
        <Button
          onClick={() => {
            handleSubmit();
          }}
          disabled={!discountMoney || listDriver.length === 0}
          className="submitBtn float-right"
          color="success"
        >
          <i className="fa fa-save"></i>&nbsp; Thực hiện
        </Button>
      </FormGroup>
    );
  };

  return (
    <div>
      {renderSearch()}
      {renderTableData()}
      {renderSubmit()}
    </div>
  );
}

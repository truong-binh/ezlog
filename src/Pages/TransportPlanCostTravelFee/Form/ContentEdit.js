import React, { useEffect, useState, useCallback, useRef } from 'react';
import ContentEditable from 'react-contenteditable';
import Select from 'react-select';
import { connect } from 'react-redux';
import { toast } from 'react-toastify';
import httpClient from 'HttpClient/index';
import {
  actionTruckingFeeUpdatePayment,
  actionUpdateAddingTruckingFeeTravelFee,
  actionUpdateAddingTruckingFeeTruckingFee,
  actionUpdateTruckingFeeTravelFee,
  actionUpdateTruckingFeeTruckingFee,
  updateTravelFee
} from 'actions/truckingfee';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { numberOf } from 'commons/MathUtils';
import { checkValidateString, checkValueField } from 'commons/ValidateEditable';
import { TIME_SHOW_ALERT_MESS, TYPE_OF_EDIT_TRUCKING_FEE } from 'const/common';

import { preSubmitDetailTransportCost, preSubmitTransportPlanCost } from './utils';
import { DownOutlined } from '@ant-design/icons';

import 'Pages/TransportPlanCostTravelFee/style.css';
import { Input } from 'antd';

const listFieldUpdatePayment = [
  'LiftOnPayment',
  'LiftOffPayment',
  'LawPayment',
  'IncurredPayment',
  'OtherPayment',
  'AdvancesPaidByCustomers',

];

const listFieldCommission = [
  'ComCallTruck',
  'ComByEmp',
  'ComForEmp',
  'OpsFee',
  'PartnerFee',
  'OpsFeeByEmp',
  'PartnerForWho'
];

const listFieldAllowNegative = ['AdditionalOil', 'TyreFee', 'IncurredPayment', 'DiscountMoney'];

// Build flat payload matching exact ListAddingFee structure for commission fields
// Used with /AddingTruckingFee/update/truckingfee endpoint
const buildCommissionPayload = (item) => {
  return {
    Id: item.Id,
    TruckingPlanId: item.TruckingPlanId ?? 0,
    ConsignmentId: item.ConsignmentId ?? null,
    RouteId: item.RouteId ?? null,
    StartingPointId: item.StartingPointId ?? null,
    DestinationId: item.DestinationId ?? null,
    Distance: item.Distance ?? null,
    DeliveryDate: item.DeliveryDate ?? null,
    LoadStandardOil: item.LoadStandardOil ?? null,
    NonLoadStandardOil: item.NonLoadStandardOil ?? null,
    IsLoad: item.IsLoad ?? null,
    OilPrice: item.OilPrice ?? null,
    StandardOil: item.StandardOil ?? null,
    OilMoney: item.OilMoney ?? null,
    OilNorm: item.OilNorm ?? null,
    LoadDistance: item.LoadDistance ?? null,
    NonLoadDistance: item.NonLoadDistance ?? null,
    RealBulkUnitPrice: item.RealBulkUnitPrice ?? null,
    ContractBulkUnitPrice: item.ContractBulkUnitPrice ?? null,
    RentedBulkUnitPrice: item.RentedBulkUnitPrice ?? null,
    TruckingFee: item.TruckingFee ?? null,
    TruckingFeeContract: item.TruckingFeeContract ?? null,
    RentedTruckingFee: item.RentedTruckingFee ?? null,
    TravelAllowance: item.TravelAllowance ?? null,
    TicketFee: item.TicketFee ?? null,
    MealAllowance: item.MealAllowance ?? null,
    LawFee: item.LawFee ?? null,
    TyreFee: item.TyreFee ?? null,
    OverTime: item.OverTime ?? null,
    OverTimePrice: item.OverTimePrice ?? null,
    OtherFee: item.OtherFee ?? null,
    IsCancel: item.IsCancel ?? null,
    SortIndex: item.SortIndex ?? null,
    Note: item.Note ?? null,
    CreatedBy: item.CreatedBy ?? null,
    CreatedDate: item.CreatedDate ?? null,
    ModifiedBy: item.ModifiedBy ?? null,
    ModifiedDate: item.ModifiedDate ?? null,
    RealTransportFeePrice: item.RealTransportFeePrice ?? null,
    ContractTransportFeePrice: item.ContractTransportFeePrice ?? null,
    AdditionalOil: item.AdditionalOil ?? null,
    HasRelocatedNewDestination: item.HasRelocatedNewDestination ?? false,
    TravelAllowanceBonus: item.TravelAllowanceBonus ?? null,
    OutsourcedDeposit: item.OutsourcedDeposit ?? null,
    Consignment: null,
    Route: null,
    StartingPoint: null,
    Destination: null,
    RelatedRoute: null,
    DeliveryWeight: item.DeliveryWeight ?? null,
    ReceiveWeight: item.ReceiveWeight ?? null,
    DiscountMoney: item.DiscountMoney ?? null,
    RentedIncurredFee: item.RentedIncurredFee ?? null,
    IncurredTruckingFee: item.IncurredTruckingFee ?? null,
    TaxOil: item.TaxOil ?? null,
    AllocationOil: item.AllocationOil ?? null,
    IsOtherFee: item.IsOtherFee ?? false,
    ComCallTruck: numberOf(item.ComCallTruck ?? 0),
    ComForEmp: numberOf(item.ComForEmp ?? 0),
    ComByEmp: numberOf(item.ComByEmp ?? 0),
    ComTotal: numberOf(item.ComCallTruck ?? 0) + numberOf(item.ComForEmp ?? 0),
    OpsFee: numberOf(item.OpsFee ?? 0),
    OpsFeeByEmp: numberOf(item.OpsFeeByEmp ?? 0),
    PartnerFee: numberOf(item.PartnerFee ?? 0),
    PartnerForWho: numberOf(item.PartnerForWho ?? 0),
    GoodTypeId: item.GoodTypeId ??  null,
    TruckingTypeId: item.TruckingTypeId ?? null,
    GoodsCategoryId: item.GoodsCategoryId ?? null,
    CustomerId: item.CustomerId ?? null,
    ContCategoryId1: item.ContCategoryId1 ?? null,
    ContCategoryId2: item.ContCategoryId2 ?? null,
    ReceiveTruckingFee: item.ReceiveTruckingFee ?? null,
    ReturnTruckingFee: item.ReturnTruckingFee ?? null,
  };
};

function InputTable(props) {
  const htmlDefault =
    props.type === 'select'
      ? (props.value ? props.value.toString() : '')
      : props.type === 'text' || props.type === 'checkbox'
        ? props.value
        : props.value
          ? props.value.toString()
          : '0';
  useEffect(() => {
    setHtmlValue(htmlDefault ?? '');
  }, [props.value]);
  const [error, setError] = useState(undefined);
  const [htmlValue, setHtmlValue] = useState('');
  const handleValidate = (value, type, fieldName) => {
    let isCurrency = true;
    switch (type) {
      case 'price':
        if (listFieldAllowNegative.includes(fieldName)) {
          const isAcceptNegative = true;
          return checkValueField(value, 12, isCurrency, isAcceptNegative);
        }
        return checkValueField(value, 12, isCurrency);
      case 'Currency':
        if (listFieldAllowNegative.includes(fieldName)) {
          const isAcceptNegative = true;
          return checkValueField(value, 12, isCurrency, isAcceptNegative);
        }
        return checkValueField(value, 12, isCurrency);
      case 'number':
        isCurrency = false;
        if (fieldName === 'OverTime') {
          return checkValueField(value, 3, isCurrency);
        }
        if (listFieldAllowNegative.includes(fieldName)) {
          const isAcceptNegative = true;
          return checkValueField(value, 3, isCurrency, isAcceptNegative);
        }
        return checkValueField(value, 6, isCurrency);
      case 'Note':
        return checkValidateString(value, 100, false);
      default:
        return null;
    }
  };

  const handleChange = (evt) => {
    let value = props.type === 'number' || props.type === 'text' ? evt.target.value : numberOf(evt.target.value);
    let error = handleValidate(evt.target.value, props.type, props.fieldName);
    const valueString =
      props.type === 'number' || props.type === 'text' ? value.toString() : formatNumberToReadableString(value);
    setHtmlValue(valueString ?? '');
    setError(error);
  };

  const handleSubmit = (e) => {
    setIsFocus(false);
    if (e.target.textContent === htmlDefault) return;
    if (error) return;
    const value =
      props.type === 'checkbox'
        ? e.target.checked
        : props.type === 'text'
          ? e.target.textContent
          : numberOf(e.target.textContent);

    let payload = { ...props.item };
    const fieldName = props.fieldName;
    payload[fieldName] = value;
    //On edit RealTransportFeePrice, set ContractTransportFeePrice = RealTransportFeePrice if ContractTransportFeePrice = 0
    if (fieldName == 'RealTransportFeePrice') {
      payload.ContractTransportFeePrice = payload.ContractTransportFeePrice
        ? payload.ContractTransportFeePrice ?? 0
        : value;
    }
    // CalculateByWeight = 3: Theo 97% khối lượng chở
    if (fieldName == 'ReceiveWeight' && payload.CalculateByWeight == 3) {
      payload.DeliveryWeight = Math.round(((value * 97) / 100) * 100) / 100;
    }

    // For commission fields, update ListAddingFee[0] so values propagate through DefaultRoute
    if (listFieldCommission.includes(fieldName) && payload.ListAddingFee?.length > 0) {
      payload.ListAddingFee = [...payload.ListAddingFee];
      payload.ListAddingFee[0] = { ...payload.ListAddingFee[0], [fieldName]: value };
      // Recompute ComTotal on ListAddingFee[0]
      const comCallTruck = numberOf(payload.ListAddingFee[0].ComCallTruck ?? 0);
      const comForEmp = numberOf(payload.ListAddingFee[0].ComForEmp ?? 0);
      payload.ListAddingFee[0].ComTotal = comCallTruck + comForEmp;
      // Sync parent-level commission fields from ListAddingFee[0]
      listFieldCommission.forEach(f => { payload[f] = numberOf(payload.ListAddingFee[0][f] ?? 0); });
      payload.ComTotal = payload.ListAddingFee[0].ComTotal;
    }
    if (!props.isDetail) {
      payload.ScreenSetting = props.originalSettings;
      const actionPayload = preSubmitTransportPlanCost(payload, fieldName);

      if (listFieldUpdatePayment.some((item) => props.fieldName === item)) {
        props
          .updatePaymentTruckingFee({ ...actionPayload, ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT })
          .then((res) => {
            return props.handleSearchFuncs();
          })
          .then(() => {
            toast.info('Cập nhật thành công', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          })
          .catch((err) => {
            props.handleSearchFuncs();
            toast.error('Cập nhật thất bại', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      } else if (listFieldCommission.includes(fieldName)) {
        const commissionData = {
          ...buildCommissionPayload(payload.ListAddingFee?.[0] ?? payload),
          truckingFeeID: payload.Id,
          currentPage: props.truckingFee?.pagination?.pageNo ?? 1,
          ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT
        };
        console.log('commissionData', commissionData);
        props
          .updateAddingTruckingFee(commissionData)
          .then((res) => {
            return props.handleSearchFuncs();
          })
          .then(() => {
            toast.info('Cập nhật thành công', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          })
          .catch((err) => {
            props.handleSearchFuncs();
            toast.error('Cập nhật thất bại', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      } else {
        props
          .updateTruckingFee({ ...actionPayload, ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT })
          .then((res) => {
            return props.handleSearchFuncs();
          })
          .then(() => {
            toast.info('Cập nhật thành công', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          })
          .catch((err) => {
            props.handleSearchFuncs();
            toast.error('Cập nhật thất bại', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      }
    } else {
      payload.currentPage = props.truckingFee.pagination.pageNo;
      const submitData = preSubmitDetailTransportCost(payload, props.itemParent, fieldName, props);

      // Double-check: Ensure ComTotal is always recalculated for commission fields
      if (listFieldCommission.includes(fieldName)) {
        // Replace submitData with exact flat payload for commission fields
        const commissionData = {
          ...buildCommissionPayload(submitData),
          truckingFeeID: submitData.truckingFeeID,
          currentPage: submitData.currentPage,
          ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT
        };
        props.updateAddingTruckingFee(commissionData)
          .then((res) => {
            const refreshResult = props.handleSearchFuncs();
            if (refreshResult && typeof refreshResult.then === 'function') {
              return refreshResult;
            }
          })
          .then(() => {
            toast.info('Cập nhật thành công', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          })
          .catch((err) => {
            props.handleSearchFuncs();
            console.log(err);
            toast.error('Cập nhật thất bại', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      } else {
        props.updateAddingTruckingFee({ ...submitData, ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT })
          .then((res) => {
            if (props.fieldName === 'IsOtherFee' && value) {
              return props.updateTravelFee([{ Id: payload.TruckingPlanId }]).then((res) => {
                const refreshResult = props.handleSearchFuncs();
                if (refreshResult && typeof refreshResult.then === 'function') {
                  return refreshResult;
                }
              });
            } else {
              const refreshResult = props.handleSearchFuncs();
              if (refreshResult && typeof refreshResult.then === 'function') {
                return refreshResult;
              }
            }
          })
          .then(() => {
            toast.info('Cập nhật thành công', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          })
          .catch((err) => {
            props.handleSearchFuncs();
            console.log(err);
            toast.error('Cập nhật thất bại', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      }
    }
  };
  const heightDiv = !error ? '100%' : 'calc(100% - 40px)';
  const [isFocus, setIsFocus] = useState(false);
  const fontSize = isFocus ? 25 : null;

  const handleSelectChange = (selectedOption) => {
    const selectedValue = selectedOption ? parseInt(selectedOption.value, 10) : 0;
    setHtmlValue(selectedValue ? selectedValue.toString() : '');

    const fieldName = props.fieldName;
    let payload = { ...props.item };
    payload[fieldName] = selectedValue;

    if (!props.isDetail) {
      // For commission fields, update ListAddingFee[0] so values propagate through DefaultRoute
      if (listFieldCommission.includes(fieldName) && payload.ListAddingFee?.length > 0) {
        payload.ListAddingFee = [...payload.ListAddingFee];
        payload.ListAddingFee[0] = { ...payload.ListAddingFee[0], [fieldName]: selectedValue };
        const comCallTruck = numberOf(payload.ListAddingFee[0].ComCallTruck ?? 0);
        const comForEmp = numberOf(payload.ListAddingFee[0].ComForEmp ?? 0);
        payload.ListAddingFee[0].ComTotal = comCallTruck + comForEmp;
        // Sync parent-level commission fields from ListAddingFee[0]
        listFieldCommission.forEach(f => { payload[f] = numberOf(payload.ListAddingFee[0][f] ?? 0); });
        payload.ComTotal = payload.ListAddingFee[0].ComTotal;
      }
      payload.ScreenSetting = props.originalSettings;
      const selectActionPayload = preSubmitTransportPlanCost(payload, fieldName);
      if (listFieldCommission.includes(fieldName)) {
        const commissionData = {
          ...buildCommissionPayload(payload.ListAddingFee?.[0] ?? payload),
          truckingFeeID: payload.Id,
          currentPage: props.truckingFee?.pagination?.pageNo ?? 1,
          ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT
        };
        props
          .updateAddingTruckingFee(commissionData)
          .then((res) => {
            return props.handleSearchFuncs();
          })
          .then(() => {
            toast.info('Cập nhật thành công', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          })
          .catch((err) => {
            props.handleSearchFuncs();
            toast.error('Cập nhật thất bại', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      } else {
        props
          .updateTruckingFee({ ...selectActionPayload, ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT })
          .then((res) => {
            return props.handleSearchFuncs();
          })
          .then(() => {
            toast.info('Cập nhật thành công', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          })
          .catch((err) => {
            props.handleSearchFuncs();
            toast.error('Cập nhật thất bại', {
              position: toast.POSITION.TOP_CENTER,
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      }
    } else {
      payload.currentPage = props.truckingFee.pagination.pageNo;
      const submitData = preSubmitDetailTransportCost(payload, props.itemParent, fieldName, props);

      let apiCall;
      if (listFieldCommission.includes(fieldName)) {
        const commissionData = {
          ...buildCommissionPayload(submitData),
          truckingFeeID: submitData.truckingFeeID,
          currentPage: submitData.currentPage,
          ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT
        };
        apiCall = props.updateAddingTruckingFee(commissionData);
      } else {
        apiCall = props.updateAddingTruckingFee({ ...submitData, ChangesType: TYPE_OF_EDIT_TRUCKING_FEE.FROM_INPUT });
      }
      apiCall
        .then((res) => {
          const refreshResult = props.handleSearchFuncs();
          if (refreshResult && typeof refreshResult.then === 'function') {
            return refreshResult;
          }
        })
        .then(() => {
          toast.info('Cập nhật thành công', {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        })
        .catch((err) => {
          props.handleSearchFuncs();
          toast.error('Cập nhật thất bại', {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    }
  };

  return (
    <>
      {props.type === 'checkbox' ? (
        <input
          onChange={(e) => {
            handleSubmit(e);
          }}
          type="checkbox"
          name="IsConfirmUpdatePlan"
          onFocus={() => setIsFocus(true)}
          checked={htmlValue}
          defaultChecked={htmlValue}
          // disabled={props.disabled}
          style={{ width: '100%', height: 20, zIndex: 2 }}
        ></input>
      ) : props.type === 'select' ? (
        <Select
          value={props.options?.find(opt => opt.value === (props.value || parseInt(htmlValue, 10))) || null}
          onChange={handleSelectChange}
          options={props.options || []}
          isDisabled={props.disabled}
          isClearable
          isSearchable
          placeholder="Chọn"
          noOptionsMessage={({ inputValue }) => inputValue ? `Không tìm thấy "${inputValue}"` : 'Không có dữ liệu'}
          menuPortalTarget={document.body}
          menuPosition="fixed"
          styles={{
            control: (base) => ({ ...base, minHeight: '30px', minWidth: '100%', fontSize: '13px' }),
            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
            menu: (base) => ({ ...base, zIndex: 9999, minWidth: '250px' }),
            option: (base) => ({ ...base, fontSize: '13px', padding: '6px 12px' }),
            singleValue: (base) => ({ ...base, fontSize: '13px' }),
            dropdownIndicator: (base) => ({...base, padding: '0'}),
          }}
        />
      ) : (
        <ContentEditable
          html={htmlValue}
          className={!props.disabled ? `edit-content` : 'edit-content-disable'}
          onChange={(e) => handleChange(e)}
          onBlur={(e) => handleSubmit(e)}
          style={fontSize ? { fontSize: fontSize, height: heightDiv } : { height: heightDiv }}
          onFocus={() => setIsFocus(true)}
          disabled={props.disabled}
        />
      )}
      <div>{error ? <span className="error">{error}</span> : null}</div>
    </>
  );
}
export function OilPriceSelect({ item, disabled, onSelect }) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchOilPrices = useCallback(() => {
    setLoading(true);
    const oilCategoryId = item?.OilCategoryId || '';
    httpClient
      .get(`/OilPriceInfo/search?Page=1&PageSize=200&OilCategoryId=${oilCategoryId}`)
      .then((res) => {
        const data = res.data?.data || [];
        const opts = data.map((d) => {
          const effectiveDate = d.EffectiveDate ? new Date(d.EffectiveDate).toLocaleDateString('vi-VN') : '';
          return {
            label: `${d.OilCategory?.OilCategoryName || ''} - ${formatNumberToReadableString(d.UnitPrice)}${effectiveDate ? ' - ' + effectiveDate : ''}`,
            value: d.UnitPrice,
          };
        });
        setOptions(opts);
      })
      .catch(() => {
        setOptions([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [item?.OilCategoryId]);

  useEffect(() => {
    fetchOilPrices();
  }, [fetchOilPrices]);

  return (
    <Select
      value={options.find((opt) => opt.value === item?.OilPrice) || null}
      onChange={(selectedOption) => {
        if (onSelect && selectedOption) {
          onSelect(selectedOption.value);
        }
      }}
      options={options}
      isDisabled={disabled}
      isLoading={loading}
      isClearable
      isSearchable
      placeholder="Chọn giá dầu"
      noOptionsMessage={() => 'Không có dữ liệu'}
      menuPortalTarget={document.body}
      menuPosition="fixed"
      styles={{
        control: (base) => ({ ...base, minHeight: '28px', minWidth: '100%', fontSize: '12px' }),
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        menu: (base) => ({ ...base, zIndex: 9999, minWidth: '250px' }),
        option: (base) => ({ ...base, fontSize: '12px', padding: '4px 10px' }),
        singleValue: (base) => ({ ...base, fontSize: '12px' }),
        dropdownIndicator: (base) => ({...base, padding: '0'}),
      }}
    />
  );
}

export function OilPriceInputWithSelect({ item, disabled, input, meta, onChange }) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [inputValue, setInputValue] = useState(input?.value || '');
  const containerRef = useRef(null);

  const fetchOilPrices = useCallback(() => {
    setLoading(true);
    const oilCategoryId = item?.OilCategoryId || '';
    httpClient
      .get(`/OilPriceInfo/search?Page=1&PageSize=200&OilCategoryId=${oilCategoryId}`)
      .then((res) => {
        const data = res.data?.data || [];
        const opts = data.map((d) => {
          const effectiveDate = d.EffectiveDate ? new Date(d.EffectiveDate).toLocaleDateString('vi-VN') : '';
          return {
            label: `${d.OilCategory?.OilCategoryName || ''} - ${formatNumberToReadableString(d.UnitPrice)}${effectiveDate ? ' - ' + effectiveDate : ''}`,
            value: d.UnitPrice,
          };
        });
        setOptions(opts);
      })
      .catch(() => {
        setOptions([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [item?.OilCategoryId]);

  useEffect(() => {
    fetchOilPrices();
  }, [fetchOilPrices]);

  useEffect(() => {
    setInputValue(input?.value || '');
  }, [input?.value]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }

    const timer = setTimeout(() => {
      document.addEventListener('pointerdown', handleClickOutside);
    }, 50);
    
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    if (input && input.onChange) {
      input.onChange(value);
    }
    if (onChange) {
      onChange(e);
    }
  };

  const handleSelectPrice = (price) => {
    const formattedPrice = formatNumberToReadableString(price);
    setInputValue(formattedPrice);
    if (input && input.onChange) {
      input.onChange(formattedPrice);
    }
    setIsDropdownOpen(false);
    if (onChange) {
      const event = { target: { value: formattedPrice } };
      onChange(event);
    }
  };

  return (
    <div ref={containerRef} className='dropdown-custom-container'>
      <Input
        {...input}
        type="text"
        className='input-oil'
        disabled={disabled}
        onChange={handleInputChange}
        placeholder="Nhập hoặc chọn giá dầu"
        value={inputValue}
      />
      <button
        type="button"
        className='dropdown-custom-btn'
        disabled={disabled}
        onMouseDown={(e) => {
          e.preventDefault();
          setIsDropdownOpen(!isDropdownOpen);
          if (!isDropdownOpen && item?.OilCategoryId) {
            fetchOilPrices();
          }
        }}
        title="Chọn từ danh sách giá dầu"
      >
        <DownOutlined />
      </button>
      {isDropdownOpen && (
        <div className='dropdown-custom-oil'>
          {loading && <div style={{ padding: '8px 12px', textAlign: 'center', color: '#999' }}>Đang tải...</div>}
          {!loading && options.length === 0 && (
            <div style={{ padding: '8px 12px', textAlign: 'center', color: '#999' }}>Không có dữ liệu</div>
          )}
          {!loading &&
            options.map((option, index) => (
              <div
                key={index}
                className='dropdown-custom-item'
                onMouseEnter={(e) => (e.target.style.backgroundColor = '#f5f5f5')}
                onMouseLeave={(e) => (e.target.style.backgroundColor = '#fff')}
                onClick={(e) => {
                  setIsDropdownOpen(false);
                  handleSelectPrice(option.value);
                  
                }}
              >
                {option.label}
              </div>
            ))}
        </div>
      )}
      {meta && meta.touched && meta.error && (
        <div style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{meta.error}</div>
      )}
    </div>
  );
}

const mapStateToProps = (state) => ({
  // ...state,
  truckingFee: state.truckingFeeStore.truckingFee,
  originalSettings: state.fieldSettingStore.originalSettings
});

export default connect(mapStateToProps, {
  updateTruckingFee: actionUpdateTruckingFeeTravelFee,
  updateTruckingFeeTruckingFee: actionUpdateTruckingFeeTruckingFee,
  updateAddingTruckingFee: actionUpdateAddingTruckingFeeTravelFee,
  updateAddingTruckingFeeTruckingFee: actionUpdateAddingTruckingFeeTruckingFee,
  updatePaymentTruckingFee: actionTruckingFeeUpdatePayment,
  updateTravelFee: updateTravelFee
})(React.memo(InputTable));

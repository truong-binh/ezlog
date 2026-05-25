import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWarningCars, fetchWarningExpirationDate } from 'actions';

import DropDownDashBoard from './dropDownDashBoard';

const REGISTRY_TYPE = 10;
const CIRCULATE = 11;
const INSURANCETNDS = 12;
const INSURANCEVC = 16;
const BANKLOAN = 13;
const BANKINTEREST = 14;
const LOCATE = 15;
const MOOC_REGISTRY = 42;
const TRANSPORTATION_COSTS = 43;
const OTHER_INSURANCE_FEES = 51;
const CARGO_INSURANCE = 44;
const CAR_PURCHASE_DEPRECIATION = 45;
const UPGRADE_DEPRECIATION = 46;
const OTHER_DEPRECIATION = 47;
const CAMERA_FEE = 48;
const FIRST_BACKUP = 49;
const SECOND_BACKUP = 50;
const EXPIRATION_DATE = 'expirationDate';
export const SPARE_PART = 'SparePart';

const arrayWarning = [
  { id: 0, name: 'Hạn đăng kiểm và lưu thông', tables: [{ table: 'Hạn đăng kiểm & lưu thông' }] },
  {
    id: 1,
    name: 'Hạn bảo hiểm (TNDS + VC + HH )',
    tables: [
      { table: 'TNDS', Id: INSURANCETNDS },
      { table: 'Vật chất', Id: INSURANCEVC },
      { table: 'Hàng hóa', Id: CARGO_INSURANCE }
    ]
  },
  { id: 2, name: 'Khấu hao', tables: [{ table: 'Hạn ngân hàng' }] },
  { id: 3, name: 'Dịch vụ theo xe', tables: [{ table: 'Hạn định vị' }] },
  { id: 4, name: 'Quản lý quá hạn', tables: [{ table: 'Danh mục', Id: SPARE_PART }, { table: 'Ngày quá hạn' }] }
];

export default function WarningCarTable() {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState(null);
  const { warningCarsPagination, warningCars } = useSelector((state) => state.dashboardStore);

  const getType = (tabIndex) => {
    switch (tabIndex) {
      // 0 Hạn đăng kiểm & lưu thông
      // 1 Hạn bảo hiểm (TNDS + VC + HH)
      // 2 Hạn ngân hàng đổi tên thành khấu hao
      // 3 Hạn định vị đổi tên thành dịch vụ theo xe
      case 0:
        return `${REGISTRY_TYPE},${CIRCULATE},${MOOC_REGISTRY},${TRANSPORTATION_COSTS},${OTHER_INSURANCE_FEES}`;
      case 1:
        return `${INSURANCETNDS},${INSURANCEVC},${CARGO_INSURANCE}`;
      case 2:
        return `${BANKLOAN},${BANKINTEREST},${CAR_PURCHASE_DEPRECIATION},${UPGRADE_DEPRECIATION},${OTHER_DEPRECIATION}`;
      case 3:
        return `${LOCATE},${CAMERA_FEE},${FIRST_BACKUP},${SECOND_BACKUP}`;
      case 4:
        return EXPIRATION_DATE;
      default:
        return;
    }
  };

  const handleClick = (index) => {
    if (index !== activeTab) {
      const type = getType(index);
      if (type === EXPIRATION_DATE) {
        dispatch(fetchWarningExpirationDate()).then((res) => {
          setActiveTab(index);
        });
      } else {
        dispatch(fetchWarningCars(type, 1, warningCarsPagination?.pageSize)).then((res) => {
          setActiveTab(index);
        });
      }
    } else {
      setActiveTab(null);
    }
  };

  return (
    <>
      {arrayWarning.map((item, index) => {
        return (
          <DropDownDashBoard
            activeTab={activeTab}
            warningCars={warningCars}
            handleClick={handleClick}
            item={item}
            key={index}
          />
        );
      })}
    </>
  );
}
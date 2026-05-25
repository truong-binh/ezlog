import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import { actionGetAllContainers } from 'actions/container';
// import { Button } from '../reactstrap'
import { addProperty } from 'commons/columnTreeUtils';
import { SCREEN_NAME } from 'const/common';
import { styleWithScrollTable } from 'const/styleConstant';
import { customSettings } from 'Pages/TransportPlanCostTravelFee/columRenderFile';
import { mapTableNotEditData } from 'Pages/TransportPlanCostTravelFee/tableData';

import 'Pages/TransportPlanCostTravelFee/style.css';
const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTableCost'));

const aggregations = [
  'StandardOilTotal',
  'TravelAllowanceFeeTotal',
  'RentedTruckingFeeTotal',
  'TruckingFeeTotal',
  'TruckingFeeContractTotal',
  'ScaledOverallReceiveWeight',
  'ScaledOverallDeliveryWeight',
  'NetWeight',
  'ReceiveWeight',
  'DeliveryWeight',
  'CostIncurred',
  'OverTimePrice',
  'OverTime',
  'OverTimeFee',
  'Distance',
  // 'RentedBulkUnitPrice',
  'RentedTruckingFee',
  // 'RealTransportFeePrice',
  'TruckingFee',
  // 'ContractTransportFeePrice',
  'TruckingFeeContract',
  // 'OilNorm',
  'StandardOil',
  // 'OilPrice',
  'TicketFee',
  'MealAllowance',
  'LawFee',
  'TyreFee',
  'OtherFee',
  'TravelAllowance',
  'LiftOnPayment',
  'LiftOffPayment',
  'LawPayment',
  'IncurredPayment',
  'OtherPayment',
  'CustomerAdvance',
  'TravelAllowanceWithoutOtherFee',
  'AdditionalOil',
  'RentedIncurredFee',
  'DiscountMoney',
  'LossWeight',
  'CompanyPaidWeightLoss',
  'DriverPaidWeightLoss',
  'DriverPaidLoss'
];

export function Index(props) {
  useEffect(() => {
    props.getAllContainers();
  }, []);
  const checkAddPropertiesColumns = (columns, customSetting) => {
    const result = customSetting ? addProperty(columns, customSetting) : columns;
    return result;
  };
  const displayColumnsAfterAddprorerty = checkAddPropertiesColumns(props.displayColumns, customSettings);

  const handleOnChangePage = (page) => {
    if (page) {
      props.onChangePage(page);
    } else props.onChangePage();
  };

  return (
    <React.Fragment>
      <CustomizeTable
        id={`${SCREEN_NAME.TRANSPORTATION_PLAN_COST_TRAVEL_FEE.key}TableData`}
        keepPositionWhenChangeData
        loading={props.loading}
        hover
        bordered
        striped
        responsive
        // ref={table}
        dataSource={mapTableNotEditData(props.truckingFee?.data, props?.containers, props?.truckingFee?.pagination)}
        pageSize={100000000}
        // column={TABLE_COLUMNS}
        // column={props.displayColumns}
        column={displayColumnsAfterAddprorerty}
        className={styleWithScrollTable('max-content-carmanage')}
        pagination={{
          // customizable: props.loading || props?.truckingFee?.pagination?.totalPage <= 1,
          onChange: handleOnChangePage,
          total: props?.truckingFee?.pagination?.totalRecord,
          current: props?.truckingFee?.pagination?.pageNo,
          customizable: true
        }}
        allowSelection
        // s
        summaryBy={{
          label: 'Tổng',
          aggregations: aggregations.map((item) => {
            return {
              index: item,
              func: 'sum',
              getValue: getRenderInputValue
            };
          })
        }}
        formatRow={[
          {
            condition: (record, index) => true,
            style: {
              backgroundColor: 'white'
            }
          }
          //   {
          //     condition: (record, i) => !record.EditableTruckingFee && record.EditableTruckingFee !== null,
          //     style: {
          //       backgroundColor: BACKGROUND_DISABLE_ACTIONS,
          //       fontWeight: 500
          //     }
          //   }
        ]}
      ></CustomizeTable>
    </React.Fragment>
  );
}
const mapStateToProps = (state) => ({
  ...state,
  displayColumns: state.setupDialogStore.displayColumns,
  containers: state.containerStore.containersData.data.map((container) => ({
    ...container,
    value: container.Id,
    label: container.Abbr
  }))
});
const mapDispatchToProps = {
  getAllContainers: actionGetAllContainers
};

// export default connect(mapStateToProps, mapDispatchToProps)(React.memo(Index), areEqual);
export const TableData = connect(mapStateToProps, mapDispatchToProps)(React.memo(Index, areEqual));

// function equalArray(a, b, type) {
//   if (a.length === 0 && b.length === 0) return true;
//   if (a.length !== b.length) {
//     return false;
//   } else {
//     for (let i = 0; i < a.length; i++) {
//       if (type) {
//         if (a[i].ColumnName !== b[i].ColumnName) {
//           return false;
//         }
//       } else {
//         if (a[i].Id !== b[i].Id) {
//           return false;
//         }
//       }
//     }
//     return true;
//   }
// }

function areEqual(prevProps, nextProps) {
  const isNotChangeFieldTruckingFee = ['truckingFee'].some((field) => prevProps[field] === nextProps[field]);
  const isNotChangeDisplayColumns = prevProps.displayColumns === nextProps.displayColumns;
  const isNotChangeField = isNotChangeDisplayColumns && isNotChangeFieldTruckingFee;

  if (isNotChangeField) {
    return true;
  } else {
    return false;
  }
}

function getRenderInputValue(item, fieldName) {
  const isNotHtmlObject = typeof item !== 'object';
  let children = item?.props?.children;
  children = typeof children === 'number' || typeof children === 'string' ? children : 0;
  let value = item?.props?.value;
  value = typeof value === 'number' || typeof value === 'string' ? value : 0;
  let valueChild = item?.props?.children?.props?.value;
  valueChild = typeof valueChild === 'number' || typeof valueChild === 'string' ? valueChild : 0;
  const result = isNotHtmlObject ? item : children || value || valueChild;
  return result;
}

import React from 'react';
import { Table } from 'reactstrap';
import { fommatCurrency } from 'commons/ValidateEditable';
import { createPdfColumns } from 'Pages/SettlementCustomers/utils';
import InputTable from 'views/ContentEdit/InputTable';
export const TABLE_COLUMNS = [
  {
    Id: 1,
    label: 'STT',
    index: 'index',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    //rowSpan: 2,
    bodyStyle: { minWidth: '70px' }
  },
  {
    Id: 2,
    label: 'Ngày nhận',
    index: 'ReceiveTruckingFeeDate',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  },
  {
    Id: 3,
    label: 'Ngày giao',
    index: 'DeliveryDate',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  },
  {
    Id: 4,
    label: 'Số Cont',
    index: 'ContNo',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  },
  {
    Id: 5,
    label: 'Số xe',
    index: 'TractorTrailer',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  },
  {
    Id: 6,
    label: 'Tuyến VC',
    index: 'Address',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  },
  {
    Id: 7,
    label: 'Loại hàng',
    index: 'GoodsCategoryName',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  },
  {
    Id: 8,
    label: 'Trọng lượng hàng LX giao',
    index: 'ReceiveWeight',
    Display: true,
    Size: 150,
    DisplayStatus: true,
    bodyStyle: { minWidth: '150px' }
  },
  {
    Id: 9,
    label: 'Cân tổng hàng LX giao',
    index: 'ScaledOverallReceiveWeight',
    Display: true,
    Size: 150,
    DisplayStatus: true,
    bodyStyle: { minWidth: '150px' }
  },
  {
    Id: 10,
    label: 'Trọng lượng hàng LX nhận',
    index: 'DeliveryWeight',
    Display: true,
    Size: 150,
    DisplayStatus: true,
    bodyStyle: { minWidth: '150px' }
  },
  {
    Id: 11,
    label: 'Cân tổng hàng LX nhận',
    index: 'ScaledOverallDeliveryWeight',
    Display: true,
    Size: 150,
    DisplayStatus: true,
    bodyStyle: { minWidth: '150px' }
  },
  {
    Id: 12,
    label: 'Chênh lệch (Kg)',
    index: 'Diff',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  },
  {
    Id: 13,
    label: 'Chênh lệch cân tổng (Kg)',
    index: 'TotalDiff',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  },
  {
    Id: 14,
    label: 'Trọng lượng hao hụt cho phép (Kg)',
    index: 'ReduceLimit',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  },
  {
    Id: 15,
    label: 'Trọng lượng hao hụt ngoài định mức (Kg)',
    index: 'ReduceOutLimit',
    DisplayStatus: true,
    bodyClassName: 'text-center',
    Size: 70,
    bodyStyle: { minWidth: '70px' }
    //rowSpan: 2
  }
];
function mapDatareduceFee(data, reduceValue) {
  if (data && data.length === 0) return [];
  const result = data.map((el) => {
    const deliveryWeightList = el.field.map((item) => {
      return item.DeliveryWeight || 0;
    });
    const receiveWeightList = el.field.map((item) => {
      return item.ReceiveWeight || 0;
    });

    const wastageRate = reduceValue?.WastageRate ?? 0;
    const unitPrice = reduceValue?.CompensationPrice ?? 0;
    const deliveryWeight =
      deliveryWeightList && deliveryWeightList.length > 0 ? deliveryWeightList.reduce(totalFunc) : 0;
    const receiveWeight = receiveWeightList && receiveWeightList.length > 0 ? receiveWeightList.reduce(totalFunc) : 0;
    const reduceLimit = reduceValue ? (wastageRate * receiveWeight) / 100 : 0;
    const diffCurrent = receiveWeight - deliveryWeight;
    const compensation = diffCurrent - reduceLimit;
    return {
      ...el,
      address: el?.field[0]?.Address ?? '',
      deliveryWeight: Math.round(deliveryWeight * 10) / 10,
      receiveWeight: Math.round(receiveWeight * 10) / 10,
      reduceLimit: Math.round(reduceLimit * 10) / 10,
      diffCurrent: Math.round(diffCurrent * 10) / 10,
      compensation: Math.round(compensation * 10) / 10,
      UnitPriceFee: Math.round(unitPrice * 10) / 10,
      TotalAmountCompensation: Math.round(compensation * unitPrice * 10) / 10
    };
  });
  return result;
}

export function totalFunc(accumulator, currentValue) {
  return accumulator + currentValue;
}

export function caculatorTotalColumns(array, fieldName) {
  if ((array && array.length === 0) || !fieldName || !array) {
    return 0;
  } else {
    let result = array.map((el) => (el[`${fieldName}`] !== null ? el[`${fieldName}`] : 0));
    let total = result.reduce(totalFunc);
    return total;
  }
}

export function renderReduceFeeTotal(data, reduceValue, deliveryData) {
  //   console.log('data', deliveryData);

  const dataRender = mapDatareduceFee(deliveryData, reduceValue);
  const compensationWeight = reduceValue?.CompensationWeight ?? 0;
  const compensation = caculatorTotalColumns(dataRender, 'compensation');
  const compensationPrice = reduceValue?.CompensationPrice ?? 0;
  const total = (compensation - compensationWeight) * compensationPrice;
  const totalLoss = caculatorTotalColumns(dataRender, 'diffCurrent');
  const totalLossAccept = caculatorTotalColumns(dataRender, 'reduceLimit');
  let totalLossFinal = totalLoss - totalLossAccept;
  totalLossFinal = totalLossFinal < 0 ? 0 : totalLossFinal;
  totalLossFinal = totalLossFinal - compensationWeight;
  const totalLossMoney = totalLossFinal * compensationPrice;
  return (
    <div className="mt-2 mb-2">
      <Table bordered responsive>
        <thead>
          <tr>
            <th colSpan="10">Phí giảm trừ</th>
          </tr>
          <tr>
            <th>STT</th>
            <th>Nội dung diễn giải</th>
            <th>Lượng giao</th>
            <th>Lượng nhận</th>
            <th>Hao hụt cho phép</th>
            <th>Hao hụt thực tế</th>
            <th>Giảm trừ</th>
            <th>Lượng đền bù</th>
            <th>Đơn giá</th>
            <th>Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {dataRender && dataRender.length > 0 ? (
            <React.Fragment>
              {dataRender.map((el, i) => {
                return (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{`Đền bù hao hụt ( ${el.address} )`}</td>
                    <td className="text-right">{fommatCurrency(el.receiveWeight)}</td>
                    <td className="text-right">{fommatCurrency(el.deliveryWeight)}</td>
                    <td className="text-right">{fommatCurrency(el.reduceLimit)}</td>
                    <td className="text-right">{fommatCurrency(el.diffCurrent)}</td>
                    <td className="text-right"></td>
                    <td className="text-right">{fommatCurrency(el.compensation)}</td>
                    <td className="text-right">{fommatCurrency(el.UnitPriceFee)}</td>
                    <td className="text-right">
                      {el.TotalAmountCompensation > 0 ? fommatCurrency(el.TotalAmountCompensation) : 0}
                    </td>
                  </tr>
                );
              })}
              <tr>
                <td></td>
                <td>{totalLossFinal < 0 ? 'Đền hao hụt có giảm trừ' : 'Đền bù hao hụt theo hợp đồng'}</td>
                <td className="text-right">{fommatCurrency(caculatorTotalColumns(dataRender, 'receiveWeight'))}</td>
                <td className="text-right">{fommatCurrency(caculatorTotalColumns(dataRender, 'deliveryWeight'))}</td>
                <td className="text-right">{fommatCurrency(totalLossAccept)}</td>
                <td className="text-right">{fommatCurrency(totalLoss)}</td>
                <td className="text-right">{fommatCurrency(compensationWeight)}</td>
                <td className="text-right">{fommatCurrency(totalLossFinal)}</td>
                <td className="text-right">{fommatCurrency(compensationPrice)}</td>
                <td className="text-right">{fommatCurrency(totalLossMoney)}</td>
              </tr>
            </React.Fragment>
          ) : (
            <tr>
              <td colSpan="10" className="text-center text-danger">
                Không có dữ liệu !
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}

function extracDataSummaryTab(arr) {
  let result = [];
  let isTypeOther = 0;
  if (arr && arr.length === 0) return [];
  arr.forEach((item, i) => {
    result[i] = [];
    if (i === 0 || item.TypeId !== arr[i - 1].TypeId) {
      result[i].push(item);
      isTypeOther = i;
    } else {
      result[isTypeOther].push(item);
      result[i] = [];
    }
  });
  const resultHasData = result.filter((el) => {
    return el.length > 0;
  });
  const mapDataWithTypeId = mapTypeValue(resultHasData);
  return mapDataWithTypeId;
}

function mapTypeValue(datas) {
  if (datas && datas.length === 0) return [];
  let result = [];
  datas.forEach((item) => {
    const type = item[0].TypeId;
    result[type - 1] = item;
  });

  return result;
}

export function renderReduceFeeCar(data, updateCompanyPaidWeightLoss) {
  const summaryDataExtracted = extracDataSummaryTab(data);
  const reduceFee = summaryDataExtracted[2];
  const total = caculatorTotalColumns(reduceFee, 'TotalAmount');

  return (
    <div className="mt-1 mb-2">
      <Table bordered responsive>
        <thead>
          <tr>
            <th>STT</th>
            <th>Nội dung diễn giải</th>
            <th>Giảm trừ</th>
            <th>Số lượng</th>
            <th>Đơn giá</th>
            <th>Số tiền phát sinh + Dịch vụ (VNĐ)</th>
          </tr>
        </thead>
        <tbody>
          {reduceFee && reduceFee.length > 0 ? (
            <React.Fragment>
              {reduceFee.map((el, i) => {
                return (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{`Đền bù hao hụt ( ${el.Content} )`}</td>
                    <td>
                      {el.TruckingPlanId ? (
                        <InputTable
                          value={el.CompanyPaidWeightLoss}
                          fieldName="CompanyPaidWeightLoss"
                          type="number"
                          item={el}
                          handleSubmit={(payload) => {
                            payload.Id = payload.TruckingPlanId;
                            updateCompanyPaidWeightLoss(payload);
                          }}
                          isAcceptNegative={true}
                        />
                      ) : null}
                    </td>
                    <td className="text-right">{el.Quantity}</td>
                    <td className="text-right">{fommatCurrency(el.UnitPrice)}</td>
                    <td className="text-right">{fommatCurrency(el.TotalAmount)}</td>
                  </tr>
                );
              })}
              <tr>
                <td colSpan="5">Tổng các khoản giảm trừ</td>
                <td className="text-right">{fommatCurrency(total)}</td>
              </tr>
            </React.Fragment>
          ) : (
            <tr>
              <td colSpan="6" className="text-center text-danger">
                Không có dữ liệu !
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}

const mapValueDisplayDocumentRecudeFeeCar = (value, indexValue, i, item) => {
  switch (indexValue) {
    case 'index':
      return i + 1;
    case 'UnitPrice':
      return fommatCurrency(value);
    case 'TotalAmount':
      return fommatCurrency(value);
    case 'UnitPriceFee':
      return fommatCurrency(value);
    case 'TotalAmountCompensation':
      return value > 0 ? fommatCurrency(value) : 0;
    case 'receiveWeight':
      return fommatCurrency(value);
    case 'deliveryWeight':
      return fommatCurrency(value);
    case 'reduceLimit':
      return fommatCurrency(value);
    case 'diffCurrent':
      return fommatCurrency(value);
    case 'compensation':
      return fommatCurrency(value);
    case 'const':
      return '';
    case 'address':
      return `Đền bù hao hụt (${value})`;
    default:
      return value;
  }
};

function createTableDataDataSetReduceFeeCar(arr, columns) {
  const fieldFomatCurrency = [
    'UnitPrice',
    'TotalAmount',
    'receiveWeight',
    'deliveryWeight',
    'reduceLimit',
    'diffCurrent',
    'compensation',
    'UnitPriceFee',
    'TotalAmountCompensation'
  ];
  const alignmentCenter = ['index'];
  const result = [];
  if (!arr) return [];
  arr.forEach((data, index) => {
    const normalResult = columns.map((column) => {
      return {
        text: mapValueDisplayDocumentRecudeFeeCar(data[column.index], column.index, index, data),
        style: fieldFomatCurrency.includes(column.index)
          ? 'fomat_currency'
          : alignmentCenter.includes(column.index)
          ? 'number_format'
          : '',
        fontSize: 10
      };
    });
    result.push(normalResult);
  });
  return result;
}

export const COLUMNS_SUMMARY_REDUCE_FEE_BY_CAR = [
  { label: 'STT', index: 'index' },
  { label: 'Nội dung diễn giải', index: 'Content' },
  { label: 'Giảm trừ', index: 'CompanyPaidWeightLoss' },
  { label: 'Số lượng', index: 'Quantity' },
  { label: 'Đơn giá (VNĐ)', index: 'UnitPrice' },
  { label: 'Số tiền phát sinh + Dịch vụ (VNĐ)', index: 'TotalAmount' }
];

export function createDocReduceFeeCar(columnsTitle, arr) {
  const summaryDataExtracted = extracDataSummaryTab(arr);
  const reduceFee = summaryDataExtracted[2];
  const total = caculatorTotalColumns(reduceFee, 'TotalAmount');
  const columns = createPdfColumns(COLUMNS_SUMMARY_REDUCE_FEE_BY_CAR);
  const rows = createTableDataDataSetReduceFeeCar(reduceFee, COLUMNS_SUMMARY_REDUCE_FEE_BY_CAR);
  let totalRow = [
    { text: 'Tổng các khoản giảm trừ', colSpan: 5 },
    '',
    '',
    '',
    '',
    { text: `${fommatCurrency(total)}`, alignment: 'right' }
  ];
  let mergeDataRows = total > 0 ? [columns, ...rows, totalRow] : ['']; // sếp "không có giá trị thì ẩn đi"
  return mergeDataRows;
}

export const COLUMNS_SUMMARY_REDUCE_FEE = [
  { label: 'STT', index: 'index' },
  { label: 'Nội dung diễn giải', index: 'address' },
  { label: 'Lượng giao', index: 'receiveWeight' },
  { label: 'Lượng nhận', index: 'deliveryWeight' },
  { label: 'Hao hụt cho phép', index: 'reduceLimit' },
  { label: 'Hao hụt thực tế', index: 'diffCurrent' },
  { label: 'Giảm trừ', index: 'const' },
  { label: 'Lượng đền bù', index: 'compensation' },
  { label: 'Đơn giá (VNĐ)', index: 'UnitPriceFee' },
  { label: 'Thành tiền (VNĐ)', index: 'TotalAmountCompensation' }
];

export function createDocReduceFee(deliveryData, reduceValue) {
  const dataRender = mapDatareduceFee(deliveryData, reduceValue);
  const compensationWeight = reduceValue?.CompensationWeight ?? 0;
  const compensation = caculatorTotalColumns(dataRender, 'compensation');
  const compensationPrice = reduceValue?.CompensationPrice ?? 0;
  const total = (compensation - compensationWeight) * compensationPrice;
  const columns = createPdfColumns(COLUMNS_SUMMARY_REDUCE_FEE);
  const rows = createTableDataDataSetReduceFeeCar(dataRender, COLUMNS_SUMMARY_REDUCE_FEE);
  let totalRow = [
    '',
    { text: 'Đền bù hao hụt theo hợp đồng', fontSize: 10 },
    { text: fommatCurrency(caculatorTotalColumns(dataRender, 'receiveWeight')), alignment: 'right', fontSize: 10 },
    { text: fommatCurrency(caculatorTotalColumns(dataRender, 'deliveryWeight')), alignment: 'right', fontSize: 10 },
    { text: fommatCurrency(caculatorTotalColumns(dataRender, 'reduceLimit')), alignment: 'right', fontSize: 10 },
    { text: fommatCurrency(caculatorTotalColumns(dataRender, 'diffCurrent')), alignment: 'right', fontSize: 10 },
    { text: fommatCurrency(compensationWeight), alignment: 'right', fontSize: 10 },
    { text: fommatCurrency(compensation - compensationWeight), alignment: 'right', fontSize: 10 },
    { text: fommatCurrency(compensationPrice), alignment: 'right', fontSize: 10 },
    { text: total > 0 ? fommatCurrency(total) : 0, alignment: 'right', fontSize: 10 }
  ];
  let mergeDataRows = total ? [columns, ...rows, totalRow] : [''];
  return mergeDataRows;
}

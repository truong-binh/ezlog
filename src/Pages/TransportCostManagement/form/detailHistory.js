import React, { Fragment, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { actionSearchTransportCostHistory } from 'actions';
import { formmatDateToDDMMYYYYY, isEmptyArray } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
// import LineChartHistory from './lineChartHistory';
// import { Col, Row } from 'reactstrap';

export default function DetailHistory({ itemDetailHistory }) {
  const dispatch = useDispatch();
  const listPerPageHistory = useSelector((state) => state.transportCostReducers.listPerPageHistory);
  const dataLineChartReal = [];
  const dataLineChartContract = [];

  listPerPageHistory.forEach((item) => {
    const dataRealTransportFee = { name: item?.Phase?.PhaseName };
    const dataContractTransportFee = { name: item?.Phase?.PhaseName };
    item.TransportFeeInfos.forEach((it) => {
      const transportName = isEmptyArray(it.ListTransportFeeContCategory)
        ? it.TruckingTypeId === 3
          ? 'Hàng kiện'
          : 'Hàng rời'
        : it.ListTransportFeeContCategory.map((i) => i.Abbr).join(',');

      dataRealTransportFee[transportName] = it.RealTransportFeePrice;
      dataContractTransportFee[transportName] = it.ContractTransportFeePrice;
    });
    dataLineChartReal.push(dataRealTransportFee);
    dataLineChartContract.push(dataContractTransportFee);
  });

  const handleSearch = () => {
    const payload = {
      customerId: itemDetailHistory?.TransportFeeInfos?.[0]?.Customer?.Id || '',
      RouteName: itemDetailHistory?.RouteInfo?.RouteName || '',
      calculatingCategoryId: itemDetailHistory?.CalculatingCategoryId || '',
      vehicleCategoryId: itemDetailHistory?.VehicleCategoryId || '',
      Page: 1,
      PageSize: 200
    };
    dispatch(actionSearchTransportCostHistory(payload));
  };

  useEffect(() => {
    handleSearch();
  }, []);
  return (
    <div>
      {listPerPageHistory.map((item, index) => {
        return (
          <Fragment key={index}>
            <p className="titlePhase">
              {item?.Phase?.PhaseName}
              {'  '}
              {`(${formmatDateToDDMMYYYYY(item?.Phase?.StartDate)} - ${formmatDateToDDMMYYYYY(item?.Phase?.EndDate)})`}
            </p>
            <p className="m-0">Tuyến đường: {item?.RouteInfo?.RouteName}</p>
            <p className="">Khách hàng: {item?.TransportFeeInfos?.[0]?.Customer?.CustomerName}</p>
            <table className="customers" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th> Loại cước</th>
                  {item.TransportFeeInfos.map((itemTransportFee, index) => {
                    return (
                      <th key={index}>
                        {isEmptyArray(itemTransportFee.ListTransportFeeContCategory)
                          ? itemTransportFee.TruckingTypeId === 3
                            ? 'Hàng kiện'
                            : 'Hàng rời'
                          : itemTransportFee.ListTransportFeeContCategory.map((it) => it.Abbr).join(',')}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Thực thu</td>
                  {item.TransportFeeInfos.map((itemTransportFee, index) => {
                    return <td key={index}>{fommatCurrency(itemTransportFee.RealTransportFeePrice)}</td>;
                  })}
                </tr>
                <tr>
                  <td>Hợp đồng</td>
                  {item.TransportFeeInfos.map((itemTransportFee, index) => {
                    return <td key={index}>{fommatCurrency(itemTransportFee.ContractTransportFeePrice)}</td>;
                  })}
                </tr>
              </tbody>
            </table>
            <hr />
          </Fragment>
        );
      })}
      {/* <Row>
        <Col>
          Thực thu
          <LineChartHistory data={dataLineChartReal} />
        </Col>
        <Col>
          Hợp đồng
          <LineChartHistory data={dataLineChartContract} />
        </Col>
      </Row> */}
    </div>
  );
}

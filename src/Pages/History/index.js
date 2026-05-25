import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardBody, CardHeader, Col, Row } from 'reactstrap';
import { actionGetChangesHistory } from 'actions/History';
import moment from 'moment';

import { HISTORY_NAME, HISTORY_TYPE } from './const';

const getObjHistory = (item, key) => {
  const historyName = HISTORY_NAME.find((item) => item.index === key);
  if (historyName) {
    const { funcsFomat } = historyName;
    return {
      Old: funcsFomat ? funcsFomat(item?.OldJson[key]) : item?.OldJson[key] ?? 'Trống',
      New: funcsFomat ? funcsFomat(item?.NewJson[key]) : item?.NewJson[key] ?? 'Trống',
      Key: key,
      name: historyName
    };
  }
  return {
    Old: item?.OldJson[key] ?? 'Trống',
    New: item?.NewJson[key] ?? 'Trống',
    Key: key,
    name: historyName
  };
};

export default function Index({ itemHistory, ...props }) {
  const dispatch = useDispatch();
  const { dataHistory } = useSelector((state) => state.HistoryEditStore);

  const isObject = (obj) => {
    if (!!obj && obj.constructor === Array) return true;
    if (!!obj && obj.constructor === Object) return true;
    return false;
  };

  const formatData = dataHistory.map((item) => {
    const data = [];
    Object.keys(item?.OldJson).forEach((key) => {
      if (!isObject(item?.OldJson[key]) && !isObject(item?.NewJson[key])) {
        data.push(getObjHistory(item, key));
      }
    });
    return { ...item, data };
  });

  const getHeader = () => {
    const params = props.match.params;
    const ConsignmentCode = params?.ConsignmentCode.replaceAll('|', '/');
    switch (params?.HistoryTypeId) {
      case HISTORY_TYPE.ORDER_MANAGEMENT:
        return <>Lô hàng : {dataHistory?.[0]?.ConsignmentCode || ConsignmentCode}</>;
      case HISTORY_TYPE.DRIVER_PLAN:
        return <>Mã điều vận : {dataHistory?.[0]?.DriverPlanCode || ConsignmentCode}</>;
      case HISTORY_TYPE.DAILY_TRANSPORT_PLAN_MANAGEMENT:
        return <>Mã lô kế hoạch vận chuyển: {ConsignmentCode}</>;
      case HISTORY_TYPE.TRANSPORT_PLAN_COST_TRUCKING_FEE:
        return <>Mã điều vận : {dataHistory?.[0]?.DriverPlanCode || ConsignmentCode}</>;
      case HISTORY_TYPE.TRANSPORT_PLAN_COST_TRAVEL_FEE:
        return <>Mã điều vận : {dataHistory?.[0]?.DriverPlanCode || ConsignmentCode}</>;
      default:
        return <>Kế hoạch vận chuyển </>;
    }
  };

  const getParams = () => {
    const params = props.match.params;
    switch (params.HistoryTypeId) {
      case HISTORY_TYPE.ORDER_MANAGEMENT:
        return {
          HistoryTypeId: params.HistoryTypeId,
          consignmentId: params.Id
        };
      case HISTORY_TYPE.DRIVER_PLAN:
        return {
          HistoryTypeId: params.HistoryTypeId,
          truckingPlanId: params.Id
        };
      case HISTORY_TYPE.DAILY_TRANSPORT_PLAN_MANAGEMENT:
        return {
          HistoryTypeId: params.HistoryTypeId,
          dailyTransportPlanId: params.Id
        };
      case HISTORY_TYPE.TRANSPORT_PLAN_COST_TRUCKING_FEE:
        return {
          HistoryTypeId: params.HistoryTypeId,
          TruckingPlanId: params.Id
        };
      case HISTORY_TYPE.TRANSPORT_PLAN_COST_TRAVEL_FEE:
        return {
          HistoryTypeId: params.HistoryTypeId,
          TruckingPlanId: params.Id
        };
      default:
        return {
          HistoryTypeId: params.HistoryTypeId,
          dailyTransportPlanId: params.Id
        };
    }
  };

  const renderHeaderCardTitle = (item) => {
    const params = props.match.params;
    const ShowRoute = Object.keys(item?.NewJson)?.includes('StartingPointName');
    switch (params.HistoryTypeId) {
      case HISTORY_TYPE.TRANSPORT_PLAN_COST_TRUCKING_FEE:
        return (
          <>
            <h6>
              Cập nhật bởi: <span style={{ color: '#1eacf3' }}>{item?.ModifiedBy}</span>{' '}
            </h6>
            <h6>Vào ngày: {moment(item.ModifiedDate).format('DD.MM.YYYY HH:mm')}</h6>
            <h6>
              {ShowRoute ? (
                <>
                  Tuyến đường: {item?.NewJson?.StartingPointName} - {item?.NewJson?.DestinationName}
                </>
              ) : null}
            </h6>
            <hr />
          </>
        );
      case HISTORY_TYPE.TRANSPORT_PLAN_COST_TRAVEL_FEE:
        return (
          <>
            <h6>
              Cập nhật bởi: <span style={{ color: '#1eacf3' }}>{item?.ModifiedBy}</span>{' '}
            </h6>
            <h6>Vào ngày: {moment(item.ModifiedDate).format('DD.MM.YYYY HH:mm')}</h6>
            <h6>
              {ShowRoute ? (
                <>
                  Tuyến đường: {item?.NewJson?.StartingPointName} - {item?.NewJson?.DestinationName}
                </>
              ) : null}
            </h6>
            <hr />
          </>
        );
      default:
        return (
          <>
            <h6>
              Cập nhật bởi <span style={{ color: '#1eacf3' }}>{item?.ModifiedBy}</span>{' '}
            </h6>
            <h6>Vào ngày {moment(item.ModifiedDate).format('DD.MM.YYYY HH:mm')}</h6>
            <hr />
          </>
        );
    }
  };

  const getHistory = () => {
    const params = getParams();
    dispatch(actionGetChangesHistory(params));
  };

  useEffect(() => {
    getHistory();
  }, []);

  return (
    <div>
      <Row>
        <Col xl={12}>
          <Card>
            <CardHeader>
              <span className="title_span">Lịch sử chỉnh sửa</span>
            </CardHeader>
            <CardBody>
              <h5>{getHeader()}</h5>
              <hr />
              {dataHistory.length > 0 ? (
                <>
                  {formatData.map((item, index) => {
                    return (
                      <div key={index}>
                        {renderHeaderCardTitle(item)}

                        <ul>
                          {item?.ChangesType === 3 ? (
                            <li>
                              <span style={{ color: '#1eacf3' }}>{item?.ChangesNote}</span>
                            </li>
                          ) : (
                            item.data.map((it, i) => {
                              if (it.Old !== it.New && it.name) {
                                return (
                                  <li key={i}>
                                    <span style={{ color: '#1eacf3' }}>{it?.name?.value}</span> Chỉnh sửa từ{' '}
                                    <span style={{ color: '#ffc107' }}>{it.Old}</span> sang{' '}
                                    <span style={{ color: '#f50505' }}>{it.New}</span>
                                  </li>
                                );
                              }
                              return null;
                            })
                          )}
                        </ul>
                        <hr />
                      </div>
                    );
                  })}
                </>
              ) : (
                <>Không có lịch sử chỉnh sửa</>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

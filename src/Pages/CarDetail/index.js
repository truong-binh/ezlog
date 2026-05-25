import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Col, Row } from 'reactstrap';
import { getDetailTractorTrailer } from 'actions/CarDetail';

import CarDetail from './components/carDetail';
import TransportationPlan from './components/transportationPlan';

export default function Index({ item, onClickEdit, onClickAdd }) {
  const dispatch = useDispatch();
  const { data, truckings } = useSelector((state) => state.CarHistoryStore);
  const { isLoading, isLoadingSummary } = useSelector((state) => state?.driverPlanStore);
  const dataDriverPlan = useSelector((state) => state?.driverPlanStore?.input?.data ?? []);
  const [activeCar, setActiveCar] = useState({});

  const handleClickEdit = (item) => {
    onClickEdit(item);
  };

  const onSearch = () => {
    const params = { TractorTrailerId: item.TractorTrailerId, Day: item.DepartureDate };
    dispatch(getDetailTractorTrailer(params));
  };

  useEffect(() => {
    setActiveCar({});
    onSearch();
  }, [dataDriverPlan]);

  return (
    <div>
      <Row>
        <Col style={{ overflowX: 'auto', height: '100vh' }} xs={7}>
          <TransportationPlan
            activeCar={activeCar}
            setActiveCar={(item) => {
              setActiveCar(item);
            }}
            TruckingPlans={truckings ?? []}
          />
        </Col>
        <Col xs={5}>
          <CarDetail
            isLoading={isLoading}
            isLoadingSummary={isLoadingSummary}
            onClickAdd={onClickAdd}
            activeCar={activeCar}
            handleClickEdit={handleClickEdit}
            data={data}
          />
        </Col>
      </Row>
    </div>
  );
}

import React, { memo, useMemo } from 'react';
import { Col, Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { isEmptyArray } from 'commons/utils';
import { chain } from 'lodash';
import moment from 'moment';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const COLOR = {
  N2_131: '#7149C6',
  C3_131: '#FC2947',
  N1_131: '#FF6000',
  C1_131: '#FFA559',
  N131: '#EBB02D',
  C131: '#FA9884',

  N1_331: '#7149C6',
  C1_331: '#FC2947',
  C2_331: '#FF6000',
  N2_331: '#FFA559',
  N331: '#EBB02D',
  C331: '#FA9884'
};

function BarCharDebt({ data, dateMode, displayColumns }) {
  const getTotalQuarterAndYear = (data, field) => {
    if (isEmptyArray(data)) return 0;
    const result = data.reduce((prev, next) => {
      return (prev += next?.[field] ?? 0);
    }, 0);
    return result;
  };

  const mapDataQuarter = (data) => {
    const groupData = chain(data)
      .groupBy('Date')
      .map((value, key) => ({ Date: key, data: value }))
      .value();

    const totalData = [];
    groupData.forEach((item) => {
      const obj = {};
      const TotalAmount = getTotalQuarterAndYear(item.data, 'TotalAmount');
      const TotalDebts = getTotalQuarterAndYear(item.data, 'TotalDebts');

      obj.N2_131 = getTotalQuarterAndYear(item.data, 'DebtsOwned');
      obj.C3_131 = getTotalQuarterAndYear(item.data, 'DebtsIncurredInPeriod');
      obj.N1_131 = getTotalQuarterAndYear(item.data, 'StartPeriodResidualDebt');
      obj.C1_131 = getTotalQuarterAndYear(item.data, 'StartPeriodResidualAmount');
      obj.N131 = TotalAmount < 0 ? Math.abs(TotalAmount) : 0;
      obj.C131 = TotalAmount > 0 ? Math.abs(TotalAmount) : 0;

      obj.N1_331 = getTotalQuarterAndYear(item.data, 'StartPeriodResidualDebtByCustomer');
      obj.C1_331 = getTotalQuarterAndYear(item.data, 'StartPeriodResidualAmountByCustomer');
      obj.C2_331 = getTotalQuarterAndYear(item.data, 'DebtsPaidByCustomer');
      obj.N2_331 = getTotalQuarterAndYear(item.data, 'AmountIncurredInPeriod');
      obj.N331 = TotalDebts < 0 ? Math.abs(TotalDebts) : 0;
      obj.C331 = TotalDebts > 0 ? Math.abs(TotalDebts) : 0;

      obj.Date = `Tháng ${moment(item.Date).format('MM')}`;
      totalData.push(obj);
    });
    return totalData;
  };

  const mapDataYear = () => {
    const groupData = chain(data)
      .groupBy('Quanter')
      .map((value, key) => ({ Date: key, data: value }))
      .value();

    const totalData = [];
    groupData.forEach((item) => {
      const obj = {};
      const TotalAmount = getTotalQuarterAndYear(item.data, 'TotalAmount');
      const TotalDebts = getTotalQuarterAndYear(item.data, 'TotalDebts');

      obj.N2_131 = getTotalQuarterAndYear(item.data, 'DebtsOwned');
      obj.C3_131 = getTotalQuarterAndYear(item.data, 'DebtsIncurredInPeriod');
      obj.N1_131 = getTotalQuarterAndYear(item.data, 'StartPeriodResidualDebt');
      obj.C1_131 = getTotalQuarterAndYear(item.data, 'StartPeriodResidualAmount');
      obj.N131 = TotalAmount < 0 ? Math.abs(TotalAmount) : 0;
      obj.C131 = TotalAmount > 0 ? Math.abs(TotalAmount) : 0;

      obj.N1_331 = getTotalQuarterAndYear(item.data, 'StartPeriodResidualDebtByCustomer');
      obj.C1_331 = getTotalQuarterAndYear(item.data, 'StartPeriodResidualAmountByCustomer');
      obj.C2_331 = getTotalQuarterAndYear(item.data, 'DebtsPaidByCustomer');
      obj.N2_331 = getTotalQuarterAndYear(item.data, 'AmountIncurredInPeriod');
      obj.N331 = TotalDebts < 0 ? Math.abs(TotalDebts) : 0;
      obj.C331 = TotalDebts > 0 ? Math.abs(TotalDebts) : 0;

      obj.Date = `Quý ${item.Date}`;
      totalData.push(obj);
    });
    return totalData;
  };
  const mapData = (data) => {
    switch (dateMode.value) {
      case 1:
        return mapDataQuarter(data);
      case 2:
        return mapDataQuarter(data);
      case 3:
        return mapDataYear(data);

      default:
        break;
    }
  };
  const dataChart = mapData(data);
  //lấy hiển thị từ displayColumns map ra những cái có SysSettingGrids(hiện tại chỉ có nhưng trường cần thiết ở trong này) push vào displayChart
  const displayChart = [];
  useMemo(
    () =>
      displayColumns.forEach((item) => {
        if (!isEmptyArray(item.SysSettingGrids)) {
          item.SysSettingGrids.forEach((it) => {
            //check xem trường này có trong obj hoặc color không có thì mới push vào,
            if (COLOR?.[it.index]) {
              displayChart.push({
                index: it.index,
                label: it.label,
                color: COLOR?.[it.index] || '#FA9884',
                formatter: (value) => new Intl.NumberFormat('en-US').format(value)
              });
            }
          });
        }
      }),
    [displayColumns, data]
  );

  return (
    <>
      <Row className="chart-debt mt-5 justify-content-center">
        {/* Biểu đồ  */}
        <ResponsiveContainer width="80%" height={600}>
          <BarChart margin={{ left: 50, right: 50 }} data={dataChart}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="Date" />
            <YAxis tickFormatter={(value) => new Intl.NumberFormat('en-US').format(value)} />
            {/* <Legend /> */}
            <Tooltip
              formatter={(value) => new Intl.NumberFormat('en-US').format(value)}
              tickFormatter={(value) => new Intl.NumberFormat('en-US').format(value)}
              content={({ payload }) => {
                return (
                  <div>
                    {(payload ?? []).map((item, index) => {
                      return (
                        <Row
                          style={{
                            backgroundColor: '#fff',
                            alignItems: 'center',
                            color: item.color,
                            padding: 10
                          }}
                          key={index}
                        >
                          <p className="mr-2 m-0">{item.name}:</p>
                          <p className=" m-0">{formatNumberToReadableString(item.value)}</p>
                        </Row>
                      );
                    })}
                  </div>
                );
              }}
            />
            {displayChart.map((item, index) => {
              return <Bar key={index} name={item.label} dataKey={item.index} fill={item.color} />;
            })}
          </BarChart>
        </ResponsiveContainer>
      </Row>
      <Row className="justify-content-center">
        {/* Chú thích */}
        {displayChart.map((item, index) => {
          return (
            <Col md={1} key={index}>
              <Row>
                <div style={{ width: 20, height: 20, marginRight: 10, backgroundColor: item.color }}></div>
                <span style={{ color: item.color }}>{item.label}</span>
              </Row>
            </Col>
          );
        })}
      </Row>
    </>
  );
}

export default memo(BarCharDebt);

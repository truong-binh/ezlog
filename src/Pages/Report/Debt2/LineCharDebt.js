import React, { memo } from 'react';
import { Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { formmatDateToDDMMYYYYY, isEmptyArray } from 'commons/utils';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const COLOR = {
  N2_131: '#7149C6',
  C2_331: '#FF6000'
};

function LineCharDebt({ data }) {
  const mapData = (data) => {
    return data.map((item) => {
      return {
        name: formmatDateToDDMMYYYYY(item.Date),
        AmountType1: item.AmountType1,
        AmountType2: item.AmountType2
      };
    });
  };

  const dataLineChart = mapData(data);

  return (
    <>
      <Row className="chart-debt mt-5 justify-content-center">
        <ResponsiveContainer width="80%" height={600}>
          <LineChart data={dataLineChart} margin={{ top: 5, right: 50, left: 50, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            {/* <YAxis /> */}
            <YAxis tickFormatter={(value) => new Intl.NumberFormat('en-US').format(value)} />
            <Tooltip
              content={({ payload }) => {
                return (
                  <div>
                    <Row
                      style={{
                        backgroundColor: '#fff',
                        alignItems: 'center',
                        color: payload?.[0]?.color,
                        padding: 10
                      }}
                    >
                      <p className="mr-2 m-0">Ngày:</p>
                      <p className=" m-0">{payload?.[0]?.payload?.name}</p>
                    </Row>
                    {(payload ?? []).map((item, index) => {
                      return (
                        <div key={index}>
                          <Row
                            style={{
                              backgroundColor: '#fff',
                              alignItems: 'center',
                              color: item.color,
                              padding: 10
                            }}
                          >
                            <p className="mr-2 m-0">{item.name}:</p>
                            <p className=" m-0">{formatNumberToReadableString(item.value)}</p>
                          </Row>
                        </div>
                      );
                    })}
                  </div>
                );
              }}
            />
            <Legend />
            {/* {displayChart.map((item, index) => {
              return <Line type="monotone" key={index} name={item.label} dataKey={item.index} stroke={item.color} />;
            })} */}
            <Line type="monotone" name={'Thu'} dataKey={'AmountType2'} stroke={COLOR.N2_131} />;
            <Line type="monotone" name={'Chi'} dataKey={'AmountType1'} stroke={COLOR.C2_331} />;
          </LineChart>
        </ResponsiveContainer>
      </Row>
    </>
  );
}

export default memo(LineCharDebt);

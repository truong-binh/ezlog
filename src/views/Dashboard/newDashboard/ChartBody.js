import React from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const data = [
  {
    name: 'Page A',
    uv: 4000,
    pv: 2400,
    amt: 5400
  },
  {
    name: 'Page B',
    uv: 3000,
    pv: 1398,
    amt: 1210
  },
  {
    name: 'Page C',
    uv: 2000,
    pv: 9800,
    amt: 7290
  },
  {
    name: 'Page D',
    uv: 6780,
    pv: 3908,
    amt: 4000
  },
  {
    name: 'Page E',
    uv: 3890,
    pv: 4800,
    amt: 6181
  },
  {
    name: 'Page F',
    uv: 2390,
    pv: 3800,
    amt: 2500
  },
  {
    name: 'Page G',
    uv: 5490,
    pv: 4300,
    amt: 2100
  }
];

export default function ChartBody({ arrayTruckingPlanGrouped }) {
  // static demoUrl = 'https://codesandbox.io/s/stacked-area-chart-ix341';

  return (
    <>
      <ResponsiveContainer width="100%" height={264}>
        <AreaChart
          width={1135}
          height={264}
          data={arrayTruckingPlanGrouped}
          syncId="anyId"
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0
          }}
        >
          <CartesianGrid strokeDasharray="1 1" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          {/* <Area type="monotone" dataKey="amt" stroke="#82ca9d" fill="#ff0e00" /> */}
          <Area type="monotone" dataKey="Xe nội bộ" stroke="#82ca9d" fill="#ff0e00" />
          <Area type="monotone" dataKey="Xe vendor" stroke="#82ca9d" fill="#82ca9d" />
        </AreaChart>
      </ResponsiveContainer>
      <div className="d-flex justify-content-center align-items-center">
        <div className="d-flex">
          <div className="d-flex justify-content-center align-items-center">
            <div className="color-red-chart mr-2"></div>
            <div>Xe nội bộ</div>
          </div>
          <div className="d-flex justify-content-center align-items-center ml-3">
            <div className="color-green-chart mr-2"></div>
            <div>Xe vendor</div>
          </div>
        </div>
      </div>
    </>
  );
}

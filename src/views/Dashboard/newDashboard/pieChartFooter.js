import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from 'recharts';

import { vietsubRevenue } from './data';

const data = [
  { name: 'Group A', value: 400 },
  { name: 'Group B', value: 300 },
  { name: 'Group C', value: 300 },
  { name: 'Group D', value: 200 }
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function PieChartFooter({ RevenueByDay }) {
  const formatArrayRevenue = [];
  Object.keys(RevenueByDay[0] ?? []).forEach((item) => {
    if (item === 'Id' || item === 'MonthYear' || item === 'Total') return;
    formatArrayRevenue.push({
      name: vietsubRevenue[item].name,
      value: RevenueByDay[1][item],
      color: vietsubRevenue[item].color
    });
  });
  return (
    <div className="d-flex justify-content-around">
      <div>
        <PieChart width={350} height={210}>
          <Pie
            data={formatArrayRevenue}
            width={350}
            height={220}
            startAngle={380}
            endAngle={0}
            innerRadius={50}
            outerRadius={90}
            fill="#8884d8"
            paddingAngle={5}
            dataKey="value"
            label
          >
            {formatArrayRevenue.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </div>
      <div className="font-weight-bold  d-flex flex-column justify-content-around">
        {formatArrayRevenue.map((entry, index) => (
          <div key={index} className="d-flex align-items-center">
            <div style={{ backgroundColor: entry.color }} className="color-chart mr-2"></div>
            <span>{entry.name}</span>
          </div>
        ))}
        {/* <div className="d-flex align-items-center">
          <div className="color-red-chart mr-2"></div> Phí nhiên liệu
        </div>
        <div className="d-flex align-items-center">
          <div className="color-green-chart mr-2"></div> Phí sữa chữa
        </div>
        <div className="d-flex align-items-center">
          <div className="color-blue-chart mr-2"></div> Phí vận chuyển
        </div> */}
      </div>
    </div>
  );
}

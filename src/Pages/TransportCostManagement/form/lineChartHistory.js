import React from 'react';
import { Tooltip } from 'chart.js';
import { arrColor } from 'Pages/TransportCostManagement/utils';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

export default function LineChartHistory({ data }) {
  const dataKey = [];
  data.forEach((element) => {
    for (const key in element) {
      if (key !== 'name') {
        dataKey.push(key);
      }
    }
  });

  return (
    <div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart width={730} height={250} data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          {Array.from(new Set(dataKey)).map((item, index) => {
            return <Line key={index} type="monotone" dataKey={item} stroke={arrColor[index]} />;
          })}
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

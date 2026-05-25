import React from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function LineChartFooter({ SemiTrailerWeight }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        width={656}
        height={188}
        data={SemiTrailerWeight}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="Xe đủ tải" stroke="#8884d8" activeDot={{ r: 8 }} />
        <Line type="monotone" dataKey="xe thiếu tải" stroke="#82ca9d" />
        <Line type="monotone" dataKey="xe quá tải" stroke="#ff8042" />
      </LineChart>
    </ResponsiveContainer>
  );
}

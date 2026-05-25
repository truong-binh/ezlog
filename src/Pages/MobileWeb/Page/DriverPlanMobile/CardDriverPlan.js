import React from 'react';
import { Link } from 'react-router-dom/cjs/react-router-dom';
import { Card } from 'antd';

export default function CardDriverPlan({
  DriverPlanCode,
  GoodsCategoryName,
  TransportCompany,
  CaculatingCategory,
  Id
}) {
  return (
    <Card
      style={{
        marginTop: 16
      }}
      headStyle={{
        backgroundColor: '#3498db',
        color: '#fff'
      }}
      type="inner"
      title={DriverPlanCode}
      extra={
        <Link style={{ color: '#fff' }} to={`/mobile/driver-plan/${Id}`}>
          Chi tiết
        </Link>
      }
    >
      <p>Loại hàng: {GoodsCategoryName}</p>
      <p>Khách hàng: {TransportCompany?.CustomerName}</p>
      <p>Loại chuyến: {CaculatingCategory?.Name}</p>
    </Card>
  );
}

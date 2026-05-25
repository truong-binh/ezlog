import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from 'antd';
const { Meta } = Card;
const notFoundImg =
  'https://cdn.dienthoaivui.com.vn/wp-content/uploads/2021/07/loi-404-la-gi-cach-sua-loi-404-not-found-khong-tim-thay-url-yeu-cau-3-min.jpg';
export default function CardHomePage({ src, FunctionName, linkTo }) {
  return (
    <Link style={{ textDecoration: 'none' }} className="link" to={linkTo}>
      <Card
        hoverable
        style={{
          backgroundColor: '#f3f4f6'
        }}
        cover={
          <img
            alt="example"
            style={{
              height: 170,
              objectFit: 'cover'
            }}
            src={src ?? notFoundImg}
          />
        }
      >
        <Meta title={FunctionName} description="Đi tới trang" />
      </Card>
    </Link>
  );
}

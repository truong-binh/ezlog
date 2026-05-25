import React from 'react';
import { Select } from 'antd';

export default function CustomSelect({ value = [], options = [], ...res }) {
  return <Select {...res} value={value} options={options} />;
}

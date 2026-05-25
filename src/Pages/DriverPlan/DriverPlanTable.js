import React, { memo, useEffect, useState } from 'react';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';
function DriverPlanTable({ dataSource, listChecked, mapData, ...props }) {
  const [data, setData] = useState([]);
  useEffect(() => {
    const newData = mapData(dataSource);
    setData(newData);
  }, [dataSource, listChecked]);
  return <CustomizeTable dataSource={data} {...props} />;
}

export default memo(DriverPlanTable);

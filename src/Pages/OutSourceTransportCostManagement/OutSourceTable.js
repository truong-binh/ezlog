import React, { memo, useEffect, useState } from 'react';
import CustomizeTable from 'views/CustomizeTable/CustomizeTableNew2';
import "./style.css";
function OutSourceTable({ mapData, dataSource, ...props }) {
  const [data, setData] = useState([]);
  useEffect(() => {
    const newData = mapData(dataSource);
    setData(newData);
  }, [dataSource]);

  return <CustomizeTable dataSource={data} {...props} />;
}
export default memo(OutSourceTable);

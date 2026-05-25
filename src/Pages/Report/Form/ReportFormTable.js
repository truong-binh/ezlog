import React, { memo, useEffect, useState } from 'react';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';
import CustomizeTableCurrent from 'views/CustomizeTable/CustomizeTableCurrent';
function ReportFormTable({ formatRows, dataSource, mapData, ...props }) {
  const [data, setData] = useState([]);
  useEffect(() => {
    const newData = mapData(dataSource);
    setData(newData);
  }, [dataSource]);
  return (
    <>
      <CustomizeTable
        dataSource={data}
        {...props}
        id={`${props.screenName}TableDataNew`}
        formatRow={formatRows(Array.isArray(data) ? data : [])}
      />
      <div style={{ display: 'none' }}>
        <CustomizeTableCurrent
          dataSource={data}
          {...props}
          id={`${props.screenName}TableData`}
          formatRow={formatRows(Array.isArray(data) ? data : [])}
        />
      </div>
    </>
  );
}

export default memo(ReportFormTable);

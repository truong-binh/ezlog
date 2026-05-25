import { getDateDistanceInHumanReadable } from 'commons/utils';
import React, { memo } from 'react';

function History({ item }) {
  return (
    <div style={{ height: '80vh' }} className="form-control overflow-auto">
      {item?.WorkingHistoryInfos && item?.WorkingHistoryInfos.length ? (
        item?.WorkingHistoryInfos?.map((item, index) => {
          const uniqueArr = Array.from(new Set(item?.WorkingHistoryDetailInfos.map(item => item.Id))).map(id => {
            return item?.WorkingHistoryDetailInfos.find(item => item.Id === id);
          });
          return (
            <div key={index}>
              <h6>
                Cập nhật bởi{' '}
                <span className="text-primary">
                  {item.CreatedBy} {getDateDistanceInHumanReadable(item?.CreatedDate)}{' '}
                </span>{' '}
                trước
              </h6>
              <div>
                {item.Content ?
                  <p className="ml-2" >
                    {item.Content}
                  </p> : null}
                {uniqueArr.map((wk, index) => {
                  return (
                    <p className="ml-2" key={index}>
                      {wk.Content}
                    </p>
                  );
                })}
              </div>
            </div>
          );
        })
      ) : (
        <p>Không có dữ liệu</p>
      )}
    </div>
  );
}

export default memo(History);

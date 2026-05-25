import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { actionQuotationDetailLogs } from 'actions';
import { isEmptyArray } from 'commons/utils';
import moment from 'moment';

export default function HistoryForm({ historyId }) {
  const dispatch = useDispatch();
  const { quantationHistory } = useSelector((state) => state.quotationDetailStore);
  useEffect(() => {
    dispatch(actionQuotationDetailLogs(historyId));
  }, []);
  return (
    <div style={{ height: '100vh' }} className="form-control overflow-auto">
      {/* <h1>Lịch sử</h1> */}
      {!isEmptyArray(quantationHistory) ? (
        quantationHistory.map((item, index) => {
          return (
            <div key={index}>
              <h5>
                Cập nhật bởi{' '}
                <span className="text-primary">
                  {item.ModifiedBy} {item.Range === 0 ? `ngày hôm nay` : `${item.Range} ngày trước`}
                </span>
              </h5>
              <p>
                Thay đổi trạng thái từ <span className="text-primary">{item.OldStatus ? item.OldStatus : '...'}</span>{' '}
                sang <span className="text-primary">{item.NewStatus ? item.NewStatus : '...'}</span>
              </p>
              <p>
                {' '}
                Thay đổi vào ngày {item.ModifiedDate ? moment(item.ModifiedDate).format('DD-MM-YYYY HH:mm') : '...'}
              </p>
            </div>
          );
        })
      ) : (
        <h5>Không tìm thấy lịch sử thay đổi ...</h5>
      )}
    </div>
  );
}

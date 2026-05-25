import React from 'react';
import { Button } from 'reactstrap';

export default function FormConfirmUpdatePlan({ item, handleChangeConfirmUpdatePlan }) {
  return (
    <>
      <div className="p-2">
        <ul>
          <li>
            <h6>
              Chọn <span className="text-warning">Xác nhận</span> để xác nhận thay đổi kế hoạch vận chuyển nhưng vẫn giữ
              nguyên định mức cước, dầu, tiền đường hiện tại
            </h6>
          </li>
          <li>
            <h6>
              Chọn <span className="text-success">Chạy lại định mức</span> để xác nhận thay đổi kế hoạch vận chuyển và
              chạy lại định mức theo kế hoạch mới{' '}
            </h6>
          </li>
        </ul>
      </div>
      <Button
        className="float-right  mt-2 "
        color="success"
        onClick={() => {
          handleChangeConfirmUpdatePlan(true, item, true);
        }}
      >
        <i className="fa fa-save"></i>&nbsp; Chạy lại định mức
      </Button>
      <Button
        onClick={() => {
          handleChangeConfirmUpdatePlan(true, item, false);
        }}
        className="float-right  mt-2 text-white"
        color="warning"
      >
        <i className="fa fa-save"></i>&nbsp; Xác nhận
      </Button>
    </>
  );
}

import React from 'react';
import { Field } from 'redux-form';

import renderFieldCheckBox from './renderFieldCheckBox';

export default function renderHeaderTable(props) {
  const { handleCheckBoxAll, handleChangeFilter } = props;

  return (
    <thead
      style={{ backgroundColor: 'var(--primary)', color: '#fff' }}
      className="position-sticky sticky-top zindex-dropdown"
    >
      <tr>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col text-center">
          <div>
            <Field
              onChange={handleCheckBoxAll}
              component={renderFieldCheckBox}
              idName="checkboxall"
              name="checkboxall"
            />
          </div>
        </th>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col">
          Tên người dùng
        </th>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col">
          Phòng ban
        </th>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col">
          Mã nhân viên
        </th>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col text-center">
          Chấm công
        </th>
      </tr>
      <tr>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col text-center"></th>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col">
          <input
            name="fullName"
            onChange={handleChangeFilter}
            style={{ height: '30px', padding: 0 }}
            className="form-control"
            type={'text'}
          ></input>
        </th>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col">
          <input
            name="DepartmentName"
            onChange={handleChangeFilter}
            style={{ height: '30px', padding: 0 }}
            className="form-control"
            type={'text'}
          ></input>
        </th>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col">
          <input
            name="EmployeeCode"
            onChange={handleChangeFilter}
            style={{ height: '30px', padding: 0 }}
            className="form-control"
            type={'text'}
          ></input>
        </th>
        <th style={{ textAlign: 'center', verticalAlign: 'middle' }} scope="col text-center">
          <input
            name="WorkingTypeAbbr"
            onChange={handleChangeFilter}
            style={{ height: '30px', padding: 0 }}
            className="form-control"
            type={'text'}
          ></input>
        </th>
      </tr>
    </thead>
  );
}

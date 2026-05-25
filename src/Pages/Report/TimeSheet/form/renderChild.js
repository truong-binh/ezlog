import React, { memo, useEffect, useState } from 'react';
import { Field } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
// import { useDispatch, useSelector } from 'react-redux';

function RenderChild({ typeOfTimekeeping, fields }) {
  const [field, setFields] = useState([]);
  const [options, setOptions] = useState(null);
  useEffect(() => {
    setFields(fields);
    const options = typeOfTimekeeping?.map((item, index) => ({
      ...item,
      label: item.WorkingTypeAbbr,
      value: item.Id
    }));
    setOptions(options);
  }, [typeOfTimekeeping, fields]);
  return (
    <tbody>
      {field.map((item, index) => {
        return (
          <tr key={index}>
            <td style={{ border: ' 1px solid #d8dbe0', textAlign: 'center', verticalAlign: 'middle' }}>
              {/* <input
                onChange={(e) => {
                  handleChangeCheckBox(e, item);
                }}
                name={`checkbox`}
                checked={item.checkbox}
                type="checkbox"
              /> */}
              <Field
                idName={`${item}.isCheck`}
                type="checkbox"
                name={`${item}.isCheck`}
                component={renderCheckboxField}
                // onChange={(value) => this.onChangeIsLoad(value, index)}
                className="mt-2"
                normalize={(value) => !!value}
              />
              {/* <Field
                onChange={(e) => {
                  handleChangeCheckBox(e, item);
                }}
                item={item}
                // checked={item.checkbox}
                component={renderFieldCheckBox2}
                idName={`${item.employeeId}.checkbox`}
                name={`${item.employeeId}.checkbox`}
              /> */}
            </td>
            <td style={{ border: ' 1px solid #d8dbe0', textAlign: 'center', verticalAlign: 'middle' }}>
              <Field name={`${item}.fullName`} component={renderField} disabled />
            </td>
            <td style={{ border: ' 1px solid #d8dbe0', textAlign: 'center', verticalAlign: 'middle' }}>
              <Field name={`${item}.DepartmentName`} component={renderField} disabled />
            </td>
            <td style={{ border: ' 1px solid #d8dbe0', textAlign: 'center', verticalAlign: 'middle' }}>
              <Field name={`${item}.EmployeeCode`} component={renderField} disabled />
            </td>
            <td style={{ border: ' 1px solid #d8dbe0', textAlign: 'center', verticalAlign: 'middle' }}>
              <div className="w-100">
                <Field
                  name={`${item}workingTypeId`}
                  options={options}
                  component={SearchableSelectInput}
                  placeholder="Chấm công"
                  // onChange={(e) => {
                  //   return handleChangeSelectWorkingTypeId(e, item);
                  // }}
                />
              </div>
            </td>
          </tr>
        );
      })}
    </tbody>
  );
}
export default memo(RenderChild);

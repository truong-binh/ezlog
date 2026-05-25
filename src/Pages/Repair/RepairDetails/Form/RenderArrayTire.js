import React from 'react';
import { Field } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

export default function RenderArrayTire({ fields, options }) {
  return (
    <>
      {fields.map((item, index) => {
        return (
          <tr key={index}>
            <td className="align-middle">
              <Field name={`${item}currentPosition`} component={SearchableSelectInput} options={options} />
            </td>
            <td className="align-middle">
              {' '}
              <Field name={`${item}dateOfInstallation`} component={renderField} type="date" />
            </td>
            <td className="align-middle">
              <Field name={`${item}numberOfDaysOfUse`} component={renderField}  />
            </td>
            <td className="align-middle">
              <Field name={`${item}tireRotationday`} component={renderField} type="date" />
            </td>
            <td className="align-middle">
              <Field name={`${item}newMountingPosition`} component={SearchableSelectInput} options={options} />
            </td>
          </tr>
        );
      })}
    </>
  );
}

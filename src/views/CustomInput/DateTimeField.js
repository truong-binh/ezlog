import React from 'react';
import { DatePicker, TimePicker } from 'antd';
import { isNullOrEmpty } from 'commons/utils';
import dayjs from 'dayjs';

export default function DateTimeField({
  input: { value, ...restInput },
  label,
  type,
  meta,
  style,
  className,
  disabled,
  mask,
  showOnUnTouch,
  placeholder,
  warning,
  ...rest
}) {
  const warnings = meta.warning || warning;
  const onOk = (value) => {
    const dateTime = type === 'time' ? dayjs(value).format('HH:mm:ss') : dayjs(value).format('YYYY-MM-DDTHH:mm:ss');
    restInput.onChange(dateTime);
  };
  const getValueDateTime = () => {
    if (isNullOrEmpty(value)) return null;
    const dateTime = type === 'time' ? dayjs(value, 'HH:mm:ss') : dayjs(value, 'YYYY-MM-DDTHH:mm:ss');
    // if (!dayjs(dateTime).isValid()) return null;
    return dateTime;
  };

  return (
    <div>
      {type === 'time' ? (
        <TimePicker
          showTime
          defaultValue={value ? dayjs(value, 'YYYY-MM-DDTHH:mm:ss') : null}
          value={value ? dayjs(value, 'HH:mm:ss') : null}
          onOk={onOk}
          placeholder={label || placeholder}
          type={type}
          style={style}
          className={`${className} form-control`}
          disabled={disabled}
        />
      ) : (
        <DatePicker
          showTime
          defaultValue={value ? dayjs(value, 'YYYY-MM-DDTHH:mm:ss') : null}
          value={value ? dayjs(value, 'YYYY-MM-DDTHH:mm:ss') : null}
          onOk={onOk}
          placeholder={label || placeholder}
          type={type}
          style={style}
          className={`${className} form-control`}
          disabled={disabled}
        />
      )}
      {(showOnUnTouch || meta?.touched || meta.error) &&
        ((meta?.error && (
          <p invalid="true" style={{ color: 'red', fontSize: 14 }}>
            {typeof meta?.error === 'object' ? meta?.error?.message : meta?.error}
          </p>
        )) ||
          (warnings && <p className="text-warning">{warning}</p>))}
    </div>
  );
}

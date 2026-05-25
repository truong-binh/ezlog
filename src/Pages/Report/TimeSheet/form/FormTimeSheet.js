import React, { useEffect, useRef, useState } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { Button, Card, CardBody, CardHeader } from 'reactstrap';
import {
  capNhatNgayAction,
  dailyTimekeepingAction,
  DeleteDailySalaryByDateAction,
  selectTimeKeepingAction,
  submitTimeSheetAction,
  toggleDetailAction
} from 'actions/TimeSheetAction';
import { getValue } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { CHECK_IN_WORKING_TYPE_ID } from 'const/common';
import { Field, FieldArray, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';

import RenderChild from './renderChild';
import renderHeaderTable from './renderHeaderTable';
import renderSelect from './renderSelect';

function FormTimeSheet(props) {
  const { data, typeOfTimekeeping, checkBoxAll, day } = useSelector((state) => state.TimeSheetReducer);
  const [state, setState] = useState('');
  const [search, setSearch] = useState({});
  const [searchData, setSearchData] = useState(data);
  const dispatch = useDispatch();

  const handleCheckBoxAll = () => {
    const {
      formData: { checkInInfos = [], isCheck }
    } = props;
    const mapInfo = checkInInfos.map((el) => {
      return { ...el, isCheck: !isCheck };
    });
    props.change('checkInInfos', mapInfo);
    props.change('isCheck', !isCheck);
  };

  const handlechangeTimekeeping = (value) => {
    props.change('headTable', value);
  };

  const handleClickAll = () => {
    const {
      formData: { checkInInfos = [], headTable = {} }
    } = props;
    const mapInfo = checkInInfos.map((el) => {
      if (el.isCheck) {
        return { ...el, workingTypeId: headTable?.Id, WorkingTypeAbbr: headTable?.WorkingTypeAbbr };
      } else {
        return { ...el };
      }
    });
    props.change('checkInInfos', mapInfo);
  };

  const handleChangeSelectTimeKeeping = (e, item) => {
    dispatch(selectTimeKeepingAction(e, item));
  };

  const handleChangeSelectWorkingTypeId = (e, item) => {
    const { checkInInfos } = props.formData;
  };

  const handleChangedailyTimeSheet = (e) => {
    const { value } = e.target;
    dispatch(dailyTimekeepingAction(value));
    dispatch(capNhatNgayAction(value));
  };

  const submitTimeSheet = () => {
    const {
      formData: { checkInInfos = [] }
    } = props;
    const action = checkInInfos.map((item) => {
      if (item.workingTypeId === 0) {
        return {
          employeeId: getValue(item?.employeeId),
          workingTypeId: null
        };
      }
      return {
        employeeId: getValue(item?.employeeId),
        workingTypeId: getValue(item?.workingTypeId) || item.workingTypeId
      };
    });
    props.change('checkInInfos', checkInInfos);
    dispatch(submitTimeSheetAction(day, action));
  };

  const deleteAllTimeSheet = () => {
    const {
      formData: { dailyTimeSheet = '' }
    } = props;
    setState('deleteAll');
    dispatch(DeleteDailySalaryByDateAction(dailyTimeSheet));
  };

  const SearchRef = useRef(null);

  const handleChangeFilter = (e) => {
    const { name, value } = e.target;
    setSearch({
      ...search,
      [name]: value
    });

    const { checkInInfos } = props.formData;
    let dataFill = searchData.map((item) => {
      const index = checkInInfos?.findIndex((it) => {
        return it.employeeId === item.employeeId;
      });
      if (index !== -1) {
        return (item = checkInInfos?.[index]);
      }
      return item;
    });
    setSearchData(dataFill);
  };

  useEffect(() => {
    let dataFill = searchData.map((item) => {
      if (item.workingTypeId) {
        return { ...item };
      }
      return {
        ...item
        //  workingTypeId: CHECK_IN_WORKING_TYPE_ID
      };
    });
    let result = dataFill.filter((item) => {
      return Object.keys(search)
        .map((key) => {
          return item[key]?.toLowerCase()?.includes(search[key]?.toLowerCase());
        })
        .reduce((x, y) => x && y, true);
    });
    if (SearchRef.current) {
      clearTimeout(SearchRef.current);
    }
    SearchRef.current = setTimeout(() => {
      props.change('checkInInfos', result);
    }, 300);
  }, [search]);

  useEffect(() => {
    setSearchData(data);
    // dispatch(StatusInfoAction());
    if (state !== 'deleteAll') {
      const newArr = data.map((item) => {
        if (!item.workingTypeId) {
          return {
            ...item,
            fullName: item.FirstName + ' ' + item.LastName,
            checkbox: false
            // workingTypeId: CHECK_IN_WORKING_TYPE_ID
          };
        }
        return {
          ...item,
          fullName: item.FirstName + ' ' + item.LastName,
          checkbox: false
        };
      });
      props.change('checkInInfos', newArr);
    } else {
      props.change('checkInInfos', data);
    }
    props.change('dailyTimeSheet', day);
  }, [data]);

  return (
    <div>
      <div className="row">
        <div className="col">
          <h6 className="form-Label ">
            <span className="font-weight-bold">Ngày chấm công: </span>
          </h6>
          <Field
            name="dailyTimeSheet"
            type="date"
            placeholder="Chấm công"
            component={renderField}
            onChange={handleChangedailyTimeSheet}
          />
        </div>
        <div className="col ">
          <h6 className="form-Label">
            <span className="font-weight-bold">Chấm công nhanh: </span>
          </h6>
          <div className="row">
            <Field
              name="Timekeeping"
              type="select"
              style={{ width: '50%', zIndex: 1111 }}
              className="zindex-tooltip"
              options={typeOfTimekeeping?.map((item, index) => ({
                ...item,
                label: item.WorkingTypeAbbr,
                value: item.Id
              }))}
              component={renderSelect}
              onChange={(value) => {
                return handlechangeTimekeeping(value);
              }}
            />
            <button onClick={handleClickAll} className="ml-2 btn btn-success">
              Chấm nhanh
            </button>
          </div>
        </div>
      </div>
      <Card className="mt-3">
        <CardHeader className="title-add-user-group-sticky">
          <div className="clearfix">
            <div className="float-left">
              {/* <i className="fa fa-align-justify"></i>Thêm người dùng vào nhóm */}
              <DeletePopConfirm
                onOk={() => deleteAllTimeSheet()}
                onCancel={() => {}}
                button={{
                  color: 'primary'
                }}
                confirmTitle={'Thông báo'}
                okText={'Tiếp tục'}
                cancelText={'Hủy'}
                okIcon={'fa fa-check'}
                cancelIcon={'fa fa-times'}
                className="button"
                buttonText="Chấm mới"
              />
            </div>
            <div className="float-right">
              <Button onClick={submitTimeSheet} className="float-right" color="success">
                <i className="fa fa-save"></i>&nbsp; Lưu
              </Button>
              <Button
                style={{ marginRight: '20px' }}
                className="float-right"
                color="secondary"
                onClick={() => {
                  dispatch(toggleDetailAction());
                }}
              >
                <i className="fa fa-times"></i>&nbsp; Đóng
              </Button>
              {/* <Button onClick={deleteAllTimeSheet} className="float-right" color="primary">
                <i className="fa fa-times"></i>&nbsp; Xóa tất cả
              </Button> */}
            </div>
          </div>
        </CardHeader>
        <CardBody className="overflow-auto p-0" style={{ maxHeight: '76vh' }}>
          <table className="table ">
            <Field
              name="headTable"
              component={renderHeaderTable}
              handleCheckBoxAll={handleCheckBoxAll}
              checkBoxAll={checkBoxAll}
              handleChangeFilter={handleChangeFilter}
            />
            <FieldArray
              component={RenderChild}
              name="checkInInfos"
              data={data}
              typeOfTimekeeping={typeOfTimekeeping}
              handleChangeSelectTimeKeeping={handleChangeSelectTimeKeeping}
              handleChangeSelectWorkingTypeId={handleChangeSelectWorkingTypeId}
            />
          </table>
        </CardBody>
      </Card>
    </div>
  );
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, 'FORMTIMESHEET');
  return {
    initialValues: {
      checkInInfos: [{}, {}],
      Timekeeping: {},
      isCheck: false,
      dailyTimeSheet: ''
    },
    formData
  };
}

export default connect(mapStateToProps)(
  reduxForm({
    form: 'FORMTIMESHEET'
  })(FormTimeSheet)
);

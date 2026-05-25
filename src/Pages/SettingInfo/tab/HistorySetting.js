import { UserOutlined } from '@ant-design/icons';
import { customerSetting, searchUser } from 'actions';
import { Col, DatePicker, Input, Row, Select, Space, Table } from 'antd';
import { getLocalStorageItem } from 'commons/localStorageUtils';
import { debounce } from 'commons/utils';
import { NAV_MENU } from 'const/localStorageKey';
import dayjs from 'dayjs';
import moment from 'moment';
import React, { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
const { RangePicker } = DatePicker;
const columns = [
  {
    title: 'STT',
    dataIndex: 'no',
    key: 'no'
  },
  {
    title: 'Màn hình',
    dataIndex: 'FunctionName',
    key: 'FunctionName'
  },
  {
    title: 'Hành động',
    dataIndex: 'ActionName',
    key: 'ActionName'
  },
  {
    title: 'Tài khoản',
    dataIndex: 'UserName',
    key: 'UserName'
  },
  {
    title: 'Ngày sửa',
    dataIndex: 'CreatedDate',
    key: 'CreatedDate',
    render: (text) => moment(text).format('DD-MM-YYYY HH:mm:ss')
  },
  {
    title: 'Content',
    dataIndex: 'Content',
    key: 'Content'
  }
];

function HistorySetting() {
  const dispatch = useDispatch();
  const [seachUserParams, setSeachUserParams] = useState({
    UserName: '',
    page: 1,
    pageSize: 200
  });
  const [payload, setPayload] = useState({
    Content: '',
    FunctionName: '',
    page: 1,
    pageSize: 200,
    UserName: '',
    FromDate: dayjs().subtract(1, 'd').format('YYYY-MM-DD'),
    ToDate: dayjs().format('YYYY-MM-DD')
  });
  useEffect(() => {
    getData({});
    dispatch(searchUser(seachUserParams));
  }, []);

  const { data, loading, pagination } = useSelector((state) => state.CustomerSettingStore);
  const { users } = useSelector((state) => state.userStore);

  const getData = debounce(({ ...res }) => {
    dispatch(customerSetting({ ...payload, ...res }));
  }, 500);
  useEffect(() => {
    getData({});
  }, [payload]);
  const mapData = (data) =>
    data?.map((i, index) => ({
      ...i,
      no: index + 1 + (pagination ? pagination.pageSize * (pagination.pageNo - 1) : 0)
    }));
  return (
    <Space direction="vertical" className="w-100">
      <div className="w-100">
        <Row gutter={[16, 16]}>
          <Col>
            <RangePicker
              defaultValue={[dayjs().subtract(1, 'd'), dayjs()]}
              size="large"
              placeholder={['Từ ngày', 'Đến ngày']}
              onChange={(e) =>
                setPayload({
                  ...payload,
                  FromDate: dayjs(e?.[0]).format('YYYY-MM-DD'),
                  ToDate: dayjs(e?.[1]).format('YYYY-MM-DD')
                })
              }
            />
          </Col>
          {/* <Col>
            <Select
              size="large"
              mode="multiple"
              placeholder="Chọn màn hình"
              onChange={handleChange}
              options={JSON.parse(getLocalStorageItem(NAV_MENU.NAV_S))?.reduce((arr, i, index) => {
                i.label = i?.name;

                i.options = i.children?.map((child) => ({ ...child, label: child.name, value: child.name })) ?? [];
                console.log(i.options);
                return [...arr, i];
              }, [])}
            />
          </Col> */}
          <Col>
            {' '}
            <Input
              size="large"
              placeholder="Màn hình"
              onChange={(e) => {
                getData({ FunctionName: e.target.value });
              }}
              //  prefix={<UserOutlined />}
            />
          </Col>
          <Col>
            <Space>
              <Select
                style={{ minWidth: '10rem' }}
                showSearch
                allowClear={true}
                prefix={<UserOutlined />}
                className="w-100"
                size="large"
                // mode="multiple"
                placeholder="Tài khoản"
                onChange={(e) => setPayload({ ...payload, UserName: e })}
                options={users?.map((item) => ({
                  ...item,
                  key: item.UserName,
                  value: item.UserName,
                  lable: item.UserName
                }))}
              />
            </Space>
          </Col>{' '}
          <Col>
            {' '}
            <Input
              size="large"
              placeholder="Content"
              onChange={(e) => {
                getData({ Content: e.target.value });
              }}
              //  prefix={<UserOutlined />}
            />
          </Col>
          <Col flex="1" className="d-flex justify-content-end mx-2">
            <CustomizePaginationNew {...pagination} onChange={(page) => getData({ page })} />{' '}
          </Col>
        </Row>
      </div>

      <Table
        footer={null}
        loading={loading}
        columns={columns}
        dataSource={mapData(data)}
        pagination={false}
        scroll={{
          x: 'max-content',
          y: 'max-content'
        }}
      />
    </Space>
  );
}

export default memo(HistorySetting);

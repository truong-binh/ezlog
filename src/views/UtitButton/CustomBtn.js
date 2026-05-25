import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FileExcelFilled, CaretDownOutlined } from '@ant-design/icons';
import { excelCustomerStyle, resetDataExcel } from 'actions/excelActive';
import {
  Badge,
  Checkbox,
  Col,
  ConfigProvider,
  Dropdown,
  Progress,
  Row,
  Select,
  Space,
  Spin,
  Switch,
  theme,
  Typography
} from 'antd';
import { extractDisplayColumnInfo } from 'commons/columnTreeUtils';
import exportExcel from 'commons/export/exportExcel';
import { GetAllDataDowload } from 'commons/GetAllDataDowload';
import { isEmptyObject, isNull } from 'commons/utils';
const { Text, Link } = Typography;

const CustomBtn = memo(({ name, onHandleClick, disabled, disableLoading, icon }) => {
  const { useToken } = theme;
  const { token } = useToken();
  const contentStyle = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary
  };
  const dispatch = useDispatch();
  const [nameBtn, setNameBtn] = useState(null);
  const [disabledBtn, setDislableBtn] = useState(true);
  const [disableLoadingBtn, setDislableLoadingBtn] = useState(true);
  const [iconBtn, setIconBtn] = useState('');
  const [rowColor, setRowColor] = useState(true);
  const [listTemplates, setListTemplates] = useState([]);
  const [sheetWiew, setSheetWiew] = useState({ showGridLines: true });
  const { loading, excelLoading, defaultData, exportData, paperSize, orientation, headerFooter } = useSelector(
    (state) => state.excelStore
  );
  const { template, displayColumnInfos, columns, displayColumns } = useSelector((state) => state.setupDialogStore);
  const listDisplayColumn = useMemo(() => {
    return exportData?.displayColumnInfos?.length > 0 ? exportData?.displayColumnInfos : displayColumns;
  }, [displayColumns, exportData]);

  useEffect(() => {
    setNameBtn(name);
    setDislableBtn(disabled);
    setDislableLoadingBtn(disableLoading);
    setIconBtn(icon);
  }, [name, onHandleClick, disabled, disableLoading, icon]);
  const setPaperSize = (value) => {
    dispatch(excelCustomerStyle({ paperSize: value }));
  };
  const changeOrientation = (value) => {
    dispatch(excelCustomerStyle({ orientation: value }));
  };
  const paper = [
    // { label: '1	', value: 1 },
    // { label: '2', value: 2 },
    // { label: '3', value: 3 },
    // { label: '4', value: 4 },
    // { label: '6', value: 6 },
    // { label: '10', value: 10 },
    // { label: '15', value: 15 },
    // { label: '16', value: 16 },
    // { label: '18', value: 18 },
    // { label: '19', value: 19 },

    { label: 'Tabloid', value: 17 },
    { label: 'B4 (JIS)', value: 12 },
    { label: 'B5 (JIS)	', value: 13 },
    { label: 'A3	', value: 8 },
    { label: 'A4	', value: 9 },
    { label: 'A5	', value: 11 }
    // { label: 'Envelope C5	', value: 28 },
    // { label: 'Envelope B5	', value: 34 },
    // { label: 'Legal	', value: 5 },
    // { label: 'Executive	', value: 7 },
    // { label: 'Envelope #10	', value: 20 },
    // { label: 'Envelope DL	', value: 27 },
    // { label: 'Envelope Monarch	', value: 37 },
    // { label: 'Double Japan Postcard Rotated	', value: 82 },
    // { label: '16K 197x273 ', value: 'mm' }
  ];
  const callExport = async () => {
    try {
      // console.log(listTemplates);
      // const promises = changeTemplate(listTemplates).map((item, index) =>
      exportExcel({
        ...exportData,
        // sheetName: exportData.sheetName + ` (${listTemplates[index].label})`,
        sheetWiew,
        headerFooter: headerFooter?.filter((i) => i.URL !== 'header'),
        // displayColumnInfos: item,
        paperSize,
        orientation,
        rowColor
      });
      // );
      // await Promise.all(promises);
      // await exportExcel({ ...exportData, paperSize, orientation, rowColor });
      // await dispatch(resetDataExcel());
    } catch (e) {
      console.log(e);
      // dispatch(resetDataExcel());
    }
  };
  useEffect(() => {
    dispatch(resetDataExcel());
  }, []);
  useEffect(() => {
    // console.log(listTemplates);
  }, [listTemplates]);
  const fecthData = async () => {
    // console.log(listTemplates);
    try {
      const { params, fucnGetAll, ...res } = exportData;
      const resultData = await GetAllDataDowload(params, exportData.fucnGetAll);
      // const promises = changeTemplate(listTemplates).map((item, index) =>
      exportExcel({
        ...res,
        // sheetName: exportData.sheetName + ` (${listTemplates[index].label})`,
        sheetWiew,
        headerFooter: headerFooter?.filter((i) => i.URL !== 'header'),
        // displayColumnInfos: item,
        data: exportData.fucnMapData(resultData),
        paperSize,
        orientation,
        rowColor
      });
      // );
      // await Promise.all(promises);
      // await dispatch(resetDataExcel());
    } catch (e) {
      console.log(e);
      // dispatch(resetDataExcel());
    }
  };

  useEffect(() => {
    if (isEmptyObject(exportData) || !exportData) return;
    const defaultTemplate = exportData?.displayColumnInfos?.filter(
      (displayColumnInfos) => displayColumnInfos.ColumnName !== 'actions'
    );
    exportData.displayColumnInfos = defaultTemplate;
    if (exportData?.params) fecthData();
    if (exportData?.data) callExport();
    return () => {
      dispatch(resetDataExcel());
    }
  }, [exportData]);

  const changeTemplate = useCallback(
    (list = listTemplates) => {
      const listTemplate = list?.map((item) => item.ColumnName);

      let listExport = [];

      listTemplate.forEach((template) => {
        const filterTemplate = (item, value) => {
          let newItem = item;
          const SysSettingGrids = item.SysSettingGrids;
          const isName = value?.includes(newItem.ColumnName);
          if (isNull(newItem) || !isName) return null;
          if (SysSettingGrids.length < 1 && isName) {
            return newItem;
          }
          if (SysSettingGrids.length > 0 && isName) {
            newItem.SysSettingGrids = SysSettingGrids.map((chil) => filterTemplate(chil, value)).filter(
              (value) => !isNull(value)
            );
          }
          // console.log('newItem', newItem);

          return newItem;
        };
        const templates = listDisplayColumn
          .map((column) => filterTemplate(column, template))
          .filter((value) => !isNull(value));
        listExport.push(templates);
      });
      return listExport;
    },
    [listTemplates, template, displayColumns, listDisplayColumn]
  );
  const listTemplate = useMemo(() => {
    const defaultTemplate = {
      value: 0,
      label: 'Mặc định',
      ColumnName: extractDisplayColumnInfo(listDisplayColumn)
        ?.filter((displayColumnInfos) => displayColumnInfos.ColumnName !== 'actions')
        ?.map((column) => column.ColumnName)
    };
    const listTemplate = template?.map((item, index) => ({
      ...item,
      value: index + 1,
      label: item.TemplateName,
      ColumnName: item.ColumnName.split(',')
    }));

    return [defaultTemplate, ...listTemplate];
  }, [template, displayColumns, listDisplayColumn]);
  useEffect(() => {
    const defaultExport = listTemplate.find((item) => item.IsDefault) ?? listTemplate?.[0];
    setListTemplates([defaultExport]);
  }, [listTemplate]);
  return (
    <div className="position-relative d-inline-block mr-1 ">
      <Badge count={defaultData?.length || 0} offset={[-40]} status="processing" overflowCount={9999}>
        <ConfigProvider
          theme={{
            token: {
              colorBgContainer: '#ced2d8'
            }
          }}
        >
          <Dropdown.Button
            className='dropdown-custom'
            size="large"
            menu={template}
            placement="bottomRight"
            icon={
              <div className="d-flex align-items-center justify-content-center">
                <CaretDownOutlined />
              </div>
            }
            dropdownRender={(menu) => (
              <Space className="p-4 " style={contentStyle}>
                <div style={{ width: '25rem' }} className="d-flex flex-column justify-content-start">
                  <Row gutter={[8, 8]}>
                    <Col xs={24}>
                      {' '}
                      <Text strong>Tùy chọn </Text>
                    </Col>
                    <Col>
                      <Space className="mb-2">
                        <Select
                          size="large"
                          defaultValue={9}
                          style={{ width: 120 }}
                          onChange={setPaperSize}
                          SysSettingGrids
                          options={paper}
                        />
                        <Select
                          size="large"
                          defaultValue="portrait"
                          style={{ width: 120 }}
                          onChange={changeOrientation}
                          arrow={{
                            pointAtCenter: true
                          }}
                          options={[
                            { value: 'landscape', label: 'Ngang' },
                            { value: 'portrait', label: 'Dọc' }
                          ]}
                        />
                      </Space>
                    </Col>
                    <Col xs={24}>
                      {' '}
                      <Text strong>Mẫu</Text>
                    </Col>
                    <Col xs={24}>
                      {' '}
                      <Select
                        mode="multiple"
                        size="large"
                        defaultValue={listTemplate.find((item) => item.IsDefault)?.value ?? 0}
                        value={listTemplates.map((item) => item.value)}
                        style={{ width: '20rem' }}
                        onChange={(_, list) => setListTemplates(list)}
                        arrow={{
                          pointAtCenter: true
                        }}
                        options={listTemplate}
                      />
                    </Col>
                    <Col xs={24}>
                      <Checkbox
                        defaultChecked={true}
                        onChange={(e) => {
                          setSheetWiew({ ...sheetWiew, showGridLines: e.target.checked });
                        }}
                      >
                        Đường lưới
                      </Checkbox>
                    </Col>
                    <Col xs={24}>
                      <Checkbox
                        defaultChecked={rowColor}
                        onChange={(e) => {
                          setRowColor(e.target.checked);
                        }}
                      >
                        In màu
                      </Checkbox>
                    </Col>
                  </Row>
                </div>
              </Space>
            )}
            onClick={() => {
              onHandleClick();
            }}
          >
            <div className="d-flex align-items-sm-center justify-content-between">
              <FileExcelFilled twoToneColor="#52c41a" style={{ color: 'green' }} />
              <span className="mx-1">{nameBtn}</span>{' '}
              {disabledBtn || excelLoading ? <Spin delay={100} className="mx-1" size="small" /> : null}
            </div>
          </Dropdown.Button>
        </ConfigProvider>
      </Badge>
      {disabledBtn || excelLoading ? (
        <Progress
          className="position-absolute z-3 "
          style={{ bottom: '-25px', right: '-11px' }}
          percent={loading}
          strokeColor={{
            from: '#108ee9',
            to: '#87d068'
          }}
        />
      ) : null}
    </div>
  );
});

export { CustomBtn };

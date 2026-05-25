import { actionGetAllConsignmentGoodsType, actionGetAllContainers, getAntinStatisticCarReport } from 'actions';
import { styleWithCard } from 'const/styleConstant';
import useSearch from 'Hook/useSearch';
import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Card, CardBody, CardHeader, Col, InputGroup, Row } from 'reactstrap';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import ExportFile from './Component/ExportFile';
import HeaderSearch from './Component/HeaderSearch';
import Table from './Component/Table';
import useUpdateFeeRate from './Hook/useUpdateFeeRate';
import { convertParams, initialValue } from './utils';

export default function Index() {
  const dispatch = useDispatch();
  const action = getAntinStatisticCarReport;
  const { data, pagination, isLoading, valueSearch, handleSetSearchValue, handleSearch } = useSearch({
    initialValue,
    convertParams,
    action
  });

  const { handleClickItem, handleUpdateFeeRate } = useUpdateFeeRate({ handleSearch });

  useEffect(() => {
    dispatch(actionGetAllConsignmentGoodsType());
    dispatch(actionGetAllContainers());
  }, []);

  return (
    <div>
      <Row>
        <Col>
          <Card className={styleWithCard()}>
            <CardHeader>
              <ExportFile valueSearch={valueSearch} handleUpdateFeeRate={handleUpdateFeeRate}/>
            </CardHeader>
            <CardBody>
              <HeaderSearch
                valueSearch={valueSearch}    
                handleSetSearchValue={handleSetSearchValue}
                handleSearch={handleSearch}
              />
              <Table
                data={data}
                isLoading={isLoading}
                handleSearch={handleSearch}
                handleClickItem={handleClickItem}
                handleSetSearchValue={handleSetSearchValue}
                handleUpdateFeeRate={handleUpdateFeeRate}
              />
              <Row>
                <Col sm={12}>
                  <InputGroup className="header-table-actions-and-paging">
                    <CustomizePaginationNew 
                      onChange={(page, pageSize) => handleSetSearchValue({page, pageSize})}
                      onShowSizeChange={(page, pageSize) => handleSetSearchValue({page, pageSize})}
                      {...pagination}
                    />
                  </InputGroup>
                </Col>
              </Row>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

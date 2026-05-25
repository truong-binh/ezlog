import { getRepairStatusInfoById } from 'actions';
import { styleWithCard } from 'const/styleConstant';
import CustomModal from 'Hook/CustomModal';
import httpClient from 'HttpClient';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Card, CardBody, CardHeader, Col, InputGroup, Row } from 'reactstrap';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import { headerPaging } from 'const/styleConstant';

import ExportFile from './Component/ExportFile';
import FormPayment from './Component/FormPayment';
import FromRepairWorkList from './Component/FromRepairWorkList';
import HeaderSearch from './Component/HeaderSearch';
import TabRepairWorkList from './Component/TabRepairWorkList';
import useSearch from './Hook/useSearch';
import useTab from './Hook/useTab';

export default function Index(props) {
  const routeParams = props?.match?.params;
  const dispatch = useDispatch();
  const [directorUser, setUserDirector] = useState([]);
  const { data, pagination, isLoading, valueSearch, handleSetSearchValue, handleSearch } = useSearch(routeParams);
  const tab = useTab(routeParams);
  const { Modal, itemsModal, handleOpenModal, handleCloseModal } = CustomModal();

  const {
    Modal: ModalPayment,
    itemsModal: itemsModalPayment,
    handleOpenModal: handleOpenModalPayment,
    handleCloseModal: handleCloseModalPayment
  } = CustomModal();

  useEffect(() => {
    dispatch(getRepairStatusInfoById(1));
    dispatch(getRepairStatusInfoById(2));
    dispatch(getRepairStatusInfoById(3));
    dispatch(getRepairStatusInfoById(4));
    getUserDirector();
  }, []);

  const getUserDirector = () => {
    httpClient.get('/User/getUsersByGroupId', { params: { groupId: 2, page: 1, pageSize: 100 } }).then((res) => {
      const users = res?.data?.data ?? [];
      setUserDirector(users?.[0] ?? {});
    });
  };

  const renderPagination = () => {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew
              onChange={(page, pageSize) => handleSetSearchValue({page, pageSize})} 
              onShowSizeChange={(page, pageSize) => handleSetSearchValue({page, pageSize})}
              {...pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  return (
    <div>
      <Row>
        <Col>
          <Card className={styleWithCard()}>
            <CardHeader>
              <ExportFile valueSearch={valueSearch} activeTab={tab.activeTab} handleOpenModal={handleOpenModal}/>
            </CardHeader>
            <CardBody>
              <HeaderSearch
                handleSetSearchValue={handleSetSearchValue}
                valueSearch={valueSearch}
                pagination={pagination}
              />
              <TabRepairWorkList
                data={data}
                isLoading={isLoading}
                handleSetSearchValue={handleSetSearchValue}
                handleOpenModal={handleOpenModal}
                handleOpenModalPayment={handleOpenModalPayment}
                handleSearch={handleSearch}
                tab={tab}
                directorUser={directorUser}
                routeParams={routeParams}
              />
              {renderPagination()}
            </CardBody>
            <Modal>
              <FromRepairWorkList
                closeOpenModal={handleCloseModal}
                handleSearch={handleSearch}
                defaultValue={itemsModal.item}
              />
            </Modal>
            <ModalPayment>
              <FormPayment
                defaultValue={itemsModalPayment.item}
                handleSearch={handleSearch}
                closeOpenModal={handleCloseModalPayment}
              />
            </ModalPayment>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

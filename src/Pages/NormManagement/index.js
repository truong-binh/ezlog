import React from 'react'
import CustomModal from 'Hook/CustomModal'
import useSearch from 'Hook/useSearch'
import TranportFeePhase from 'Pages/TranportFeePhase'
import { actionGetNormManagement } from 'actions/normmanagementAction'
import { PHASE_CATEGORY_ID } from 'const/common'
import { styleWithCard } from 'const/styleConstant'
import { Card, CardBody, CardHeader, Col, InputGroup, Row } from 'reactstrap'
import ExportFile from './Component/ExportFile'
import FormNormManagement from './Component/FormNormManagement'
import HeaderSearch from './Component/HeaderSearch'
import Table from './Component/Table'
import { convertParams, initialValue } from './utils'
import CustomizePaginationNew from 'views/CustomizePaginationNew';

export default function Index() {
    const action = actionGetNormManagement
    const { data, pagination, isLoading, valueSearch, handleSetSearchValue, handleSearch } = useSearch({ initialValue, action, convertParams });
    const { Modal, itemsModal, handleOpenModal, handleCloseModal } = CustomModal();

    const {
        Modal: ModalTranportFeePhase,
        itemsModal: itemsModalTranportFeePhase,
        handleOpenModal: handleOpenModalTranportFeePhase,
        handleCloseModal: handleCloseModalTranportFeePhase
    } = CustomModal();

    return (
        <div>
            <Row>
                <Col>
                    <Card className={styleWithCard()}>
                        <CardHeader>
                            <ExportFile
                                valueSearch={valueSearch}
                            />
                        </CardHeader>
                        <CardBody>
                            <HeaderSearch
                                valueSearch={valueSearch}
                                pagination={pagination}
                                handleSetSearchValue={handleSetSearchValue}
                                handleSearch={handleSearch}
                                handleOpenModal={handleOpenModal}
                                handleOpenModalTranportFeePhase={handleOpenModalTranportFeePhase}
                            />
                            <Table
                                data={data}
                                isLoading={isLoading}
                                handleSetSearchValue={handleSetSearchValue}
                                handleOpenModal={handleOpenModal}
                                handleSearch={handleSearch} />
                            <Row>
                                <Col sm={12}>
                                    <InputGroup className="header-table-actions-and-paging">
                                        <CustomizePaginationNew 
                                        onChange={(page, pageSize) =>  handleSetSearchValue({Page: page, PageSize: pageSize})} 
                                        onShowSizeChange={(page, pageSize) =>  handleSetSearchValue({Page: page, PageSize: pageSize})}
                                        {...pagination}
                                        />
                                    </InputGroup>
                                </Col>
                            </Row>
                        </CardBody>
                        <Modal >
                            <FormNormManagement
                                defaultValue={itemsModal.item}
                                PHASE_CATEGORY_ID_PROPS={PHASE_CATEGORY_ID.NORM_MANAGEMENT}
                                handleSearch={handleSearch}
                                handleCloseModal={handleCloseModal} />
                        </Modal>
                        <ModalTranportFeePhase openModal={itemsModalTranportFeePhase} handleCloseModal={handleCloseModalTranportFeePhase}>
                            <TranportFeePhase PHASE_CATEGORY_ID_PROPS={PHASE_CATEGORY_ID.NORM_MANAGEMENT} />
                        </ModalTranportFeePhase>
                    </Card>
                </Col>
            </Row>
        </div>
    )
}

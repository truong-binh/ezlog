import React, { memo } from 'react';
import { Button, Col, InputGroupAddon, Row } from 'reactstrap';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import ImportExcel from './ImportExcel';

function HeaderSearch({ handleSearch, handleOpenModalTranportFeePhase, handleOpenModal }) {
    return (
        <Row>
            <Col className="align-items-center">
                <Row style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <Col lg={3} md={3} xs={3}>
                    </Col>
                    <Col className="d-flex justify-content-end">
                        <ImportExcel handleSearch={handleSearch} />
                        <Button
                            onClick={() => {
                                handleOpenModalTranportFeePhase();
                            }}
                            color="success"
                            className="btn ml-2"
                        >
                            <i className="fa fa-plus" aria-hidden="true"></i> Giai đoạn
                        </Button>
                        <Button
                            onClick={() => {
                                handleOpenModal();
                            }}
                            color="success"
                            className="btn ml-2"
                        >
                            <i className="fa fa-plus" aria-hidden="true"></i> Thêm mới
                        </Button>
                    </Col>
                </Row>
            </Col>
        </Row>
    )
}

export default memo(HeaderSearch)
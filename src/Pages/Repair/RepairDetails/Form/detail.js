import React from "react";
import { Col, Form, FormGroup, Input, Label, Row } from "reactstrap";

class DetailForm extends React.Component {
    render() {
        const { detailData } = this.props;
        
        let RepairDate = detailData.RepairDate !== null ? detailData.RepairDate.slice(0, 10) : "";
        let RepairFinishDate = detailData.RepairFinishDate !== null ? detailData.RepairFinishDate.slice(0, 10) : "";
        let licensePlates = detailData.TractorTrailerId !== null ? detailData.TractorTrailer.PrePlateNo + "-" + detailData.TractorTrailer.PlateNo : "";
        return (
            <div>
                <Form>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="fieldDetail">Nội dung sửa chữa</Label>
                                <Input type="text" disabled defaultValue={detailData.RepairingContent} />
                            </FormGroup>
                        </Col>
                        <Col>
                            <FormGroup>
                                <Label for="fieldDetail">Số xe</Label>
                                <Input type="text" disabled defaultValue={licensePlates} />
                            </FormGroup>
                        </Col>
                    </Row>

                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="fieldDetail">Tên phụ tùng</Label>
                                <Input type="text" disabled defaultValue={detailData.TicketFee} />
                            </FormGroup>
                        </Col>
                        <Col>
                            <FormGroup>
                                <Label for="fieldDetail">Số lượng</Label>
                                <Input type="text" disabled defaultValue={detailData.Quantity} />
                            </FormGroup>
                        </Col>
                    </Row>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="fieldDetail">Ngày sửa</Label>
                                <Input type="date" disabled defaultValue={RepairDate} />
                            </FormGroup>
                        </Col>
                        <Col>
                            <FormGroup>
                                <Label for="fieldDetail">Ngày kết thúc</Label>
                                <Input type="date" disabled defaultValue={RepairFinishDate} />
                            </FormGroup>
                        </Col>
                    </Row>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="fieldDetail">Nơi sưa chữa</Label>
                                <Input type="text" disabled defaultValue={detailData.RepairPlace} />
                            </FormGroup>
                        </Col>
                        <Col>
                            <FormGroup>
                                <Label for="fieldDetail">Thời gian bảo hành</Label>
                                <Input type="text" disabled defaultValue={detailData.WarrantyPeriod} />
                            </FormGroup>
                        </Col>
                    </Row>
                    <FormGroup>
                        <Label for="fieldDetail">Ghi chú</Label>
                        <Input type="textarea" disabled defaultValue={detailData.Note} />
                    </FormGroup>
                </Form>
            </div>
        );
    }
}

export default DetailForm;

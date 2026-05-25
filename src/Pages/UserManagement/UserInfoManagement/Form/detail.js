import React from "react";
import { Col, Form, FormGroup, Input, Label,Row } from "reactstrap";

class DetailForm extends React.Component {

    constructor(props) {
        super(props);
        this.state = {
            valueGroup: []
        }
    }
    render() {
        const value = this.props.detailData;

        return (
            <div>
                <Form>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="Username">Tên đăng nhập</Label>
                                <Input type="text" disabled defaultValue={value.UserName} />
                            </FormGroup>
                        </Col>
                    </Row>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="FullName">Họ tên</Label>
                                <Input type="text" disabled defaultValue={value.FullName} />
                            </FormGroup>
                        </Col>
                        <Col>
                            <FormGroup>
                                <Label for="DisplayName">Tên hiển thị</Label>
                                <Input type="text" disabled defaultValue={value.DisplayName} />
                            </FormGroup>
                        </Col>
                    </Row>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="Email">Email</Label>
                                <Input type="email" disabled defaultValue={value.FormatedEmail} />
                            </FormGroup>
                        </Col>
                        <Col>
                            <FormGroup>
                                <Label for="PhoneNumber">Số điện thoại</Label>
                                <Input type="text" disabled defaultValue={value.FormatedPhoneNumber} />
                            </FormGroup>
                        </Col>

                    </Row>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="actived">Hoạt động</Label>
                                <Input type="text" disabled defaultValue={value.Actived ? 'Đang hoạt động' : 'Đã khóa'} />
                            </FormGroup>
                        </Col>
                        <Col>
                            <FormGroup>
                                <Label for="exampleEmail">Nhóm</Label>
                                <Input type="text" disabled defaultValue={value.SysGroups.reduce((acc, value, idx) => (`${idx === 0 ? acc : acc + ', '}${value.label}`),'')} />
                            </FormGroup>
                        </Col>
                    </Row>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="actived">Mô tả</Label>
                                <Input type="textarea" disabled defaultValue={value.Description} />
                            </FormGroup>
                        </Col>
                    </Row>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="CreatedBy">Người tạo</Label>
                                <Input type="text" disabled defaultValue={value.CreatedBy} />
                            </FormGroup>
                        </Col>
                        <Col>
                            <FormGroup>
                                <Label for="CreatedDate">Ngày tạo</Label>
                                <Input type="datetime-local" disabled defaultValue={value.CreatedDate ? value.CreatedDate.slice(0, 19) : ''} />
                            </FormGroup>
                        </Col>
                    </Row>
                    <Row>
                        <Col>
                            <FormGroup>
                                <Label for="ModifiedBy">Người sửa</Label>
                                <Input type="text" disabled defaultValue={value.ModifiedBy} />
                            </FormGroup>
                        </Col>
                        <Col>
                            <FormGroup>
                                <Label for="ModifiedDate">Ngày sửa</Label>
                                <Input type="datetime-local" disabled defaultValue={value.ModifiedDate ? value.ModifiedDate.slice(0, 19) : ''} />
                            </FormGroup>
                        </Col>
                    </Row>
                </Form>
            </div>
        );
    }
}

export default DetailForm;

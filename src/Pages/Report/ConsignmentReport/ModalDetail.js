import React from 'react';
import { connect } from 'react-redux';
import { Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import { actionGetDriverPlanByID } from 'actions';

class ModalDetail extends React.Component {
  componentDidMount() {
    const { value } = this.props;
    this.props.actionGetDriverPlanByID(value.TruckingPlanId);
  }
  render() {
    const { inputDetail } = this.props;
    const dataRender = inputDetail && inputDetail.data ? inputDetail.data : [];
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Số CONT 1</Label>
                <Input
                  type="text"
                  disabled
                  value={dataRender.ContSerialNo1 ? dataRender.ContSerialNo1.ContSerialNo : ''}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Số CONT 2</Label>
                <Input
                  type="text"
                  disabled
                  value={dataRender.ContSerialNo2 ? dataRender.ContSerialNo2.ContSerialNo : ''}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Tuyến đường</Label>
                <Input
                  type="text"
                  disabled
                  value={
                    dataRender && dataRender.Routes && dataRender.Routes[0] && dataRender.Routes[0].Route
                      ? dataRender.Routes[0].Route.RouteName
                      : ''
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Số ngày lưu ca</Label>
                <Input type="text" disabled defaultValue={dataRender.OverTime ? dataRender.OverTime : 0} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Lượng lái xe giao</Label>
                <Input type="text" disabled defaultValue={dataRender.DeliveryWeight ? dataRender.DeliveryWeight : 0} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Lượng lái xe nhận</Label>
                <Input type="text" disabled defaultValue={dataRender.ReceiveWeight ? dataRender.ReceiveWeight : 0} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Tính theo</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    dataRender && dataRender.IsDeliveryWeightCalculating
                      ? dataRender.IsDeliveryWeightCalculating === 1
                        ? 'Lượng lái xe nhận'
                        : 'Lượng lái xe giao'
                      : ''
                  }
                />
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    // loading: state.settingInfoStore.loading || state.setupDialogStore.loading,
    // columns: state.setupDialogStore.displayColumns,
    // dataItems: state.settingInfoStore.dataItems,
    inputDetail: state.driverPlanStore.inputDetail
  };
}

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetDriverPlanByID: (id) => dispatch(actionGetDriverPlanByID(id))
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ModalDetail);

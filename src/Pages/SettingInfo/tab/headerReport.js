import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Card, CardBody, Col, Row } from 'reactstrap';
import { getSettingInfoByGroupId } from 'actions/settingInfo';
import { mapValueToFieldReport } from 'commons/utils';
import { dataImg } from 'file/logo-image';
import MyForm from 'Pages/SettingInfo/form/form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
class HeaderReportTab extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      showForm: false,
      dataInfos: []
    };
  }

  componentDidMount() {
    this.props.getSettingInfoByGroupId(2);
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.dataItems !== nextProps.dataItems) {
      this.setState({ dataInfos: nextProps.dataItems });
    }
  }

  onShowHideForm = () => {
    const currentValue = !this.state.showForm;
    this.setState({ showForm: currentValue });
  };

  renderShowForm() {
    const cardBorderStyle = this.state.showForm
      ? {
          border: '1px solid #c8ced3',
          borderRadius: 5
        }
      : {
          borderTop: '1px solid #c8ced3',
          borderLeft: 'none',
          borderRight: 'none',
          borderBottom: 'none',
          borderRadius: 0
        };
    return (
      <React.Fragment>
        <Row>
          <Col lg={12} md={12} sm={12}>
            <Card style={{ ...cardBorderStyle }}>
              <CardBody className="card-color" style={{ paddingBottom: 5, paddingTop: 15, marginTop: -27 }}>
                <span
                  style={{
                    width: 200,
                    backgroundColor: '#fff',
                    padding: 5,
                    borderRadius: 5,
                    marginLeft: this.state.showForm ? -15 : -20
                  }}
                  disabled={this.props.loading}
                  onClick={this.onShowHideForm}
                >
                  <b>
                    {this.state.showForm ? (
                      <Fragment>
                        <i className="fa fa-angle-down" /> Ẩn cập nhật thông tin
                      </Fragment>
                    ) : (
                      <Fragment>
                        <i className="fa fa-angle-right" /> Cập nhật thông tin
                      </Fragment>
                    )}
                  </b>
                </span>
                {this.state.showForm ? (
                  <div style={{ marginTop: this.state.showForm ? 16 : 0 }}>
                    <MyForm defaultValue={this.state.dataInfos} handleCloseForm={() => this.onShowHideForm()} />
                  </div>
                ) : null}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </React.Fragment>
    );
  }

  render() {
    let { dataItems } = this.props;
    let array = dataItems ? dataItems : [];
    let companyName = mapValueToFieldReport(array, 'Report_Company_Name');
    let address = mapValueToFieldReport(array, 'Report_Company_Address');
    let taxCode = mapValueToFieldReport(array, 'Report_Company_Tax_Code');
    let phone = mapValueToFieldReport(array, 'Report_Company_Phone');
    return (
      <React.Fragment>
        <OverlayWrapper active={this.props.loading}>
          <Row>
            <Col sm="6" md="3">
              <div className=" row text-center justify-content-center">
                <img src={dataImg} width="80px" height="80px" alt="" />
              </div>
            </Col>
            <Col sm="6" md="9">
              <Row>
                <h4>{companyName}</h4>
              </Row>
              <Row>
                <h5>Mã số thuế: {taxCode} </h5>
              </Row>
              <Row>
                <h5>{address}</h5>
              </Row>
              <Row>
                <h5>Số điện thoại: {phone}</h5>
              </Row>
            </Col>
          </Row>
          <div className="pt-5">{this.renderShowForm()}</div>
        </OverlayWrapper>
      </React.Fragment>
    );
  }
}
const mapStateToProps = (state) => ({
  ...state,
  loading: state.settingInfoStore.loading,
  typeMessage: state.settingInfoStore.typeMessage,
  message: state.settingInfoStore.message,
  isShowMessage: state.settingInfoStore.isShowMessage,
  dataItems: state.settingInfoStore.dataItems
});

const mapDispatchToProps = (dispatch) => {
  return {
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    }
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(HeaderReportTab);

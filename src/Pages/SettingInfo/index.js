import React from "react";
import { connect } from "react-redux";
import {
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
} from "reactstrap";
import { updateShowAlert } from "actions";
import {
  actionCreateEmployees,
  actionDeleteEmployees,
  actionGetEmployeesPerPage,
  actionSearchEmployees,
  actionUpdateEmployees,
  getJobPosition,
  getTransportCompany,
} from "actions/employees";
import {
  fetchSetupDialogColumns,
  updateEmailPassword,
} from "actions/setupDialogAction";
import classnames from "classnames";
import { getLocalStorageItem } from "commons/localStorageUtils";
import { formatNumberToReadableString } from "commons/MathUtils";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import { styleWithCard } from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import SetupDialog from "views/SetupDialog";

import { options, settings } from "./data";
import CustomerSeting from "./tab/CustomerSetting";
import EmailTab from "./tab/email";
import HistorySetting from "./tab/HistorySetting";
import NormSetting from "./tab/norm";

import "./style.css";

class SettingInfo extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listEmployees: [],
      carCategory: [],
      isShowModalSetup: false,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      listPerPage: [],
      searchValue: "",
      panigation: {},
      activeTab: "1",
      emailPassword: "",
    };

    this.table = React.createRef();
  }

  toggle = (tab) => {
    if (this.state.activeTab !== tab) {
      this.setState({
        activeTab: tab,
      });
    }
  };

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("Employee")
      .then((res) => {
        this.props.actionGetEmployeesPerPage(
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
      })
      .catch((err) => {
        // console.log(err);
      });

    this.props.getJobPosition();
    this.props.getTransportCompany();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({
        listPerPage: nextProps.listPerPage,
      });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
    }
  }

  UNSAFE_componentWillUpdate(nextProps) {
    if (nextProps.loading) {
      return;
    }
    if (nextProps.isShowMessage) {
      if (this.state.renderAlert) {
        return;
      }
      this.setState({ renderAlert: nextProps.isShowMessage });
      this.props.updateShowAlert();
      setTimeout(() => {
        this.setState({ renderAlert: false });
      }, TIME_SHOW_ALERT_MESS);
    }
  }

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  onSearchData = (value) => {
    if (value !== "") {
      this.props.actionSearchEmployees(
        value,
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    } else {
      this.props.actionGetEmployeesPerPage(
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    }
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      let { searchValue } = this.state;
      this.onSearchData(searchValue);
    } else {
      return;
    }
  };

  onClickDelete(id) {
    this.props
      .actionDeleteEmployees(id)
      .then((res) => {
        let pageNo = parseInt(this.props.pagination.pageNo);
        if (this.state.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props
          .actionGetEmployeesPerPage(
            pageNo,
            parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
          )
          .catch((error) => {
            return error;
          });
      })
      .catch((error) => {
        return error;
      });
  }

  changePageData = (pageNo) => {
    if (this.props.isSearch) {
      this.props.actionSearchEmployees(
        this.state.searchValue,
        pageNo,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    } else {
      this.props.actionGetEmployeesPerPage(
        pageNo,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    }
  };

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false,
    });
  }

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  renderShowAlert() {
    return (
      <React.Fragment>
        {this.state.renderAlert ? (
          <CustomAlert
            type={this.props.typeMessage}
            message={this.props.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="Employee"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  //   renderActions(item) {
  //     return (
  //       <React.Fragment>
  //         <Button
  //           className="button-action mr-1"
  //           onClick={() => this.onClickDetail(item)}
  //           color="primary"
  //         >
  //           <i className="fa fa-info-circle" aria-hidden="true"></i>{" "}
  //         </Button>
  //         <Button
  //           className="button-action mr-1"
  //           onClick={() => this.onClickEdit(item)}
  //           color="warning"
  //         >
  //           {" "}
  //           <i className="fa fa-edit" aria-hidden="true"></i>{" "}
  //         </Button>

  //         <DeletePopConfirm
  //           onOk={() => this.onClickDelete(item.Id)}
  //           onCancel={() => {}}
  //           button={{
  //             color: "danger",
  //           }}
  //           confirmTitle={"Thông báo"}
  //           okText={"Xóa"}
  //           cancelText={"Hủy"}
  //           okIcon={"fa fa-check"}
  //           cancelIcon={"fa fa-times"}
  //           className="button-action"
  //         />
  //       </React.Fragment>
  //     );
  //   }

  //   renderModelDetail(item) {
  //     return (
  //       <div>
  //         <Modal
  //           isOpen={this.state.isShowModelDetail}
  //           className={"modal-primary modal-lg " + this.props.className}
  //         >
  //           <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
  //           <ModalBody>
  //             <DetailForm value={item} />
  //           </ModalBody>
  //           <ModalFooter>
  //             <Button color="secondary" onClick={this.toggleDetail}>
  //               Đóng
  //             </Button>{" "}
  //           </ModalFooter>
  //         </Modal>
  //       </div>
  //     );
  //   }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="12" xs="12">
            <HearderCardTitleAndZoom title="Thiết lập cài đặt hệ thống" />
          </Col>
        </Row>
      </div>
    );
  }

  //   renderSearchAddForm() {
  //     return (
  //       <Col span="12">
  //         <InputGroup>
  //           <InputGroupAddon addonType="prepend">
  //             <Button
  //               type="button"
  //               color="primary"
  //               onClick={(e) => this.onSearchData(this.state.searchValue)}
  //             >
  //               <i className="fa fa-search" /> Tìm kiếm
  //             </Button>
  //           </InputGroupAddon>
  //           <Input
  //             type="text"
  //             id="input1-group2"
  //             name="input1-group2"
  //             placeholder="Nhập nội dung cần tìm kiếm"
  //             onChange={(e) => this.changeValueSearch(e)}
  //             onKeyDown={(e) => this.handelOnPress(e)}
  //           />
  //           <InputGroupAddon addonType="prepend" className="ml-2">
  //             <Button
  //               block
  //               color="success"
  //               onClick={() => this.handleOpenModal("create")}
  //             >
  //               {" "}
  //               <i className="fa fa-plus" /> Thêm mới
  //             </Button>
  //           </InputGroupAddon>
  //         </InputGroup>
  //       </Col>
  //     );
  //   }

  //   renderHeaderTable() {
  //     const { listJobPosition, listTransportCompany } = this.props;
  //     return (
  //       <Row className="align-items-center mb-3">
  //         <Col sm={12}>
  //           <Row className="mt-1">
  //             <Col sm={12} md={12} lg={12} xl={8}></Col>
  //             <Col sm={12} md={12} lg={12} xl={4}>
  //               {this.renderModelDetail(this.state.modelDetail)}
  //               <Modal
  //                 isOpen={this.state.isShowModal}
  //                 toggle={() => this.handleOpenModal("create")}
  //                 className={"modal-primary modal-lg " + this.props.className}
  //               >
  //                 <ModalHeader toggle={() => this.handleOpenModal("create")}>
  //                   {this.state.modalStatus === "create"
  //                     ? TITLE_CREATE_FORM
  //                     : TITLE_EDIT_FORM}
  //                 </ModalHeader>
  //                 <ModalBody>
  //                   <MyForm
  //                     listJobPosition={listJobPosition}
  //                     listTransportCompany={listTransportCompany}
  //                     modalStatus={this.state.modalStatus}
  //                     defaultValue={this.state.modalData}
  //                     handleCloseModal={() => this.handleCloseModal()}
  //                     onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
  //                   />
  //                 </ModalBody>
  //               </Modal>
  //             </Col>
  //           </Row>
  //         </Col>
  //       </Row>
  //     );
  //   }

  renderContentTab() {
    return (
      <React.Fragment>
        {options.map((el, i) => (
          <Row key={i}>
            <Col>{el.title}</Col>
            <Col>
              <Input type="checkbox" />
            </Col>
            <Col>{el.title}</Col>
            <Col>
              <Input type="checkbox" />
            </Col>
            <Col>{el.title}</Col>
            <Col>
              <Input type="checkbox" />
            </Col>
          </Row>
        ))}
      </React.Fragment>
    );
  }

  // onChangeEmailPassword = (e) => {
  //   const value = e?.target?.value;
  //   if (value) {
  //     this.setState({
  //       emailPassword: value
  //     });
  //   }
  // };

  // onUpdateEmailPassword = () => {
  //   const value = this.state.emailPassword;
  //   if (value) {
  //     this.props
  //       .updateEmailPassword(value)
  //       .then((res) => {
  //         this.setState({ emailPassword: '' });
  //         toast.success('Cập nhật thành công!', {
  //           position: toast.POSITION.TOP_CENTER,
  //           autoClose: TIME_SHOW_ALERT_MESS
  //         });
  //       })
  //       .catch((err) => {
  //         toast.error('Cập nhật thất bại', {
  //           position: toast.POSITION.TOP_CENTER,
  //           autoClose: TIME_SHOW_ALERT_MESS
  //         });
  //       });
  //   }
  // };

  renderContent() {
    const disabledNormSetting = getLocalStorageItem("username");
    return (
      <React.Fragment>
        <Row>
          <Col className="cus_nav_menu" xs="6" sm="3" md="3">
            <Nav tabs vertical pills>
              {settings.reduce((arr, el, i) => {
                if (disabledNormSetting === "Root") {
                  arr.push(
                    <React.Fragment key={i}>
                      <NavItem>
                        <NavLink
                          className={classnames({
                            active: this.state.activeTab === `${i + 1}`,
                          })}
                          onClick={() => {
                            this.toggle(i + 1 + "");
                          }}
                        >
                          <i className="fa fa-plug"></i> {el.title}
                        </NavLink>
                      </NavItem>
                    </React.Fragment>,
                  );
                } else if (el.id > 3) {
                  arr.push(
                    <React.Fragment key={i}>
                      <NavItem>
                        <NavLink
                          className={classnames({
                            active: this.state.activeTab === `${i + 1}`,
                          })}
                          onClick={() => {
                            this.toggle(i + 1 + "");
                          }}
                        >
                          <i className="fa fa-plug"></i> {el.title}
                        </NavLink>
                      </NavItem>
                    </React.Fragment>,
                  );
                }
                return arr;
              }, [])}
            </Nav>
          </Col>
          <Col xs="6" sm="9" md="9">
            <TabContent activeTab={this.state.activeTab}>
              {disabledNormSetting === "Root" ? (
                <TabPane tabId="1">
                  <NormSetting></NormSetting>
                </TabPane>
              ) : null}
              <TabPane tabId="2">
                <EmailTab></EmailTab>
              </TabPane>
              <TabPane tabId="3">
                <CustomerSeting />
              </TabPane>
              <TabPane tabId="4">
                <HistorySetting />
              </TabPane>
            </TabContent>
          </Col>
        </Row>
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <OverlayWrapper active={this.props.loading}>
          {/*this.renderShowAlert()*/}
          <Row>
            <Col>
              <Card className={styleWithCard()}>
                <CardHeader>{this.renderExportFile()}</CardHeader>
                <CardBody>{this.renderContent()}</CardBody>
              </Card>
            </Col>
          </Row>
        </OverlayWrapper>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  listPerPage: state.employeesReducer.listPerPage.map((employee) => ({
    ...employee,
    BasicSalary: formatNumberToReadableString(employee.BasicSalary),
    PhoneNumber: employee.PhoneNumber ? employee.PhoneNumber.split(",") : [],
  })),
  listJobPosition: state.employeesReducer.listJobPosition,
  listTransportCompany: state.employeesReducer.listTransportCompany,
  loading: state.employeesReducer.loading || state.setupDialogStore.loading,
  pagination: state.employeesReducer.pagination,
  typeMessage: state.employeesReducer.typeMessage,
  message: state.employeesReducer.message,
  isShowMessage: state.employeesReducer.isShowMessage,
  isCloseModal: state.employeesReducer.isCloseModal,
  isSearch: state.employeesReducer.isSearch,
  //   setupDialogAlertMessage: state.setupDialogStore.alertMessage,
  columns: state.setupDialogStore.displayColumns,
});

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetEmployeesPerPage: (pageNo, pageSize) =>
      dispatch(actionGetEmployeesPerPage(pageNo, pageSize)),
    actionCreateEmployees: (params) => {
      dispatch(actionCreateEmployees(params));
    },
    actionUpdateEmployees: (params) => {
      dispatch(actionUpdateEmployees(params));
    },
    actionDeleteEmployees: (id) => dispatch(actionDeleteEmployees(id)),
    getJobPosition: () => {
      dispatch(getJobPosition());
    },
    getTransportCompany: () => {
      dispatch(getTransportCompany());
    },
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearchEmployees: (value, pageNo, pageSize) => {
      dispatch(actionSearchEmployees(value, pageNo, pageSize));
    },
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    updateEmailPassword: (password) => dispatch(updateEmailPassword(password)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(SettingInfo);

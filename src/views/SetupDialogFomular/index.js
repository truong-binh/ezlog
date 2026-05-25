import React, { Fragment } from 'react';
import ContentEditable from 'react-contenteditable';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  CustomInput,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table
} from 'reactstrap';
import { deleteDataFomulas } from 'actions/norm/NormSetting';
import {
  backupColumn,
  changeSetupFieldValueFormulas,
  fetchSetupDialogColumnsFormulas,
  moveDownColumn,
  moveUpColumn,
  updateSetupDialogFormulas
} from 'actions/setupDialogFormularAction';
import {
  levelColor,
  OPERATED_ITEM_COLOR,
  TABLE_HEADER_BACKGROUND_COLOR,
  TABLE_HEADER_COLOR,
  TIME_SHOW_ALERT_MESS
} from 'const/common';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { IndentComponent } from 'views/IndentComponent';

import 'react-toastify/dist/ReactToastify.css';
import './style.css';
const dataColumnsDisable = [
  'STT',
  'StandardOil',
  'Note',
  'actions',
  'UnitPrice',
  'ContractUnitPrice',
  //   'Customer',
  'Container',
  'GoodTypeGroup',
  //   'UnitContType',
  'RouteCostGroup',
  'LawFee',
  'TyreFee',
  'OtherFee',
  'TravelAllowance',
  'TicketFee',
  'MealAllowance',
  'AdditionalOil'
];
class SetupDialogFormular extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      flattedColumns: {},
      operatedColumnName: '',
      isShowModalConfirm: false
    };
  }

  static getDerivedStateFromProps(props, state) {
    // Any time the current user changes,
    // Reset any parts of state that are tied to that user.
    // In this simple example, that's just the email.
    // console.log('getDerivedStateFromProps', props, state);s
    return {
      ...state,
      flattedColumns: props.flattedColumns
    };
  }

  onChangeField = (value, column, prop) => {
    // console.log('onChangeField', value, column, prop);
    this.props.changeSetupFieldValueFormulas(value, column, prop);
    this.setState({ operatedColumnName: column.ColumnName });
    if (prop === 'RequirementValue') {
      setTimeout(() => {
        this.onChangeField(value, column, 'DisplayStatus');
      }, 100);
    }
    // this.onChangeField(value, column, 'DisplayInFormular');
  };

  //   onChangeFieldFomulas = (value, column, prop) => {
  //     this.props.changeSetupFieldValueFormulas(value, column, 'DisplayInFormular');
  //     // this.props.changeSetupFieldValueFormulas(value, column, 'RequirementValue');
  //     this.setState({ operatedColumnName: column.ColumnName });
  //   };

  onMoveUp = (columnName) => {
    // console.log('onMoveUp', columnName);
    this.props.moveUpColumn(columnName);
    this.setState({ operatedColumnName: columnName });
  };

  onMoveDown = (columnName) => {
    // console.log('onMoveUp', columnName);
    this.props.moveDownColumn(columnName);
    this.setState({ operatedColumnName: columnName });
  };

  handleSubmit = () => {
    const checkChangeFomulas = this.checkChangeFomulas();
    if (checkChangeFomulas === true) {
      const dirtySetups = this.findDirtySetup();
      // console.log('handleSubmit', dirtySetups);
      let sortedTree = [];
      if (this.props.sorted) {
        sortedTree = this.props.columns;
      }
      this.updateDirtySetup(dirtySetups, sortedTree);
    } else {
      this.handleOpenModalConfirm();
    }
  };

  findDirtySetup() {
    const flattedColumns = this.props.flattedColumns;
    const dirtySetups = [];
    for (let prop in flattedColumns) {
      const flattedColumn = flattedColumns[prop];
      if (flattedColumn.Dirty) {
        dirtySetups[dirtySetups.length] = flattedColumn;
      }
    }
    return dirtySetups;
  }

  updateDirtySetup(dirtySetups, columns) {
    this.props
      .updateSetupDialogFormulas(this.props.screenName, dirtySetups)
      .then((res) => {
        toast.info(this.props.alertMessage, {
          containerId: 'setupDialogNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.props.handleCloseModal();
        this.props
          .fetchSetupDialogColumnsFormulas(this.props.screenName)
          .then((res) => {})
          .catch((error) => {
            toast.error(this.props.alertMessage, {
              containerId: 'setupDialogNotificationToast',
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      })
      .catch((error) => {
        toast.error(this.props.alertMessage, {
          containerId: 'setupDialogNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  getColorStyle = (level, columnHasChildren, column) => {
    // console.log('getColorStyle START', level, columnHasChildren, column.ColumnName, this.state.operatedColumnName);
    let backgroundColorStyle = {};
    if (column.ColumnName === this.state.operatedColumnName) {
      backgroundColorStyle = {
        backgroundColor: OPERATED_ITEM_COLOR,
        color: '#fff',
        fontWeight: 600,
        fontStyle: 'italic'
      };
    } else if (level < levelColor.length && columnHasChildren) {
      backgroundColorStyle = { backgroundColor: levelColor[level] };
    }
    // console.log('getColorStyle END', backgroundColorStyle);
    return backgroundColorStyle;
  };

  onDeleteDataTable = () => {
    const dirtySetups = this.findDirtySetup();
    // console.log('handleSubmit', dirtySetups);
    let sortedTree = [];
    if (this.props.sorted) {
      sortedTree = this.props.columns;
    }
    this.updateDirtySetup(dirtySetups, sortedTree);
    this.props.deleteDataFomulas(this.props.screenName);
    this.handleCloseModalConfirm();
  };

  handleOpenModalConfirm() {
    this.setState({
      isShowModalConfirm: !this.state.isShowModalConfirm
    });
  }

  handleCloseModalConfirm() {
    this.setState({
      isShowModalConfirm: false
    });
  }

  renderModalConfirm() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={this.state.isShowModalConfirm}
                className={'modal-warning modal-md ' + this.props.className}
                toggle={() => this.handleOpenModalConfirm()}
              >
                <ModalHeader toggle={() => this.handleOpenModalConfirm()}>
                  Xác nhận thay đổi các trường ảnh hưởng định mức
                </ModalHeader>
                <ModalBody>Tất cả bản ghi theo định mức cũ sẽ bị xóa bỏ. Bạn chắc chắn ?</ModalBody>
                <ModalFooter>
                  <Button color="success" onClick={this.onDeleteDataTable}>
                    Xác nhận
                  </Button>{' '}
                  <Button
                    color="danger"
                    onClick={() => {
                      this.props.handleCloseModal();
                      this.props.backupColumn();
                      this.setState({ operatedColumnName: '' });
                    }}
                  >
                    Đóng
                  </Button>
                </ModalFooter>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderRowsForColumn(column, level, index, length) {
    const style = { padding: 0 };
    const columnHasChildren = !!(column && column.SysSettingGrids && column.SysSettingGrids.length > 0);
    // console.log('render column', column.ColumnName, columnHasChildren);
    const backgroundColorStyle = this.getColorStyle(level, columnHasChildren, column);
    // console.log('render column', column.ColumnName, columnHasChildren, backgroundColorStyle);
    return column.ColumnName ? (
      <Fragment key={column.ColumnName}>
        <tr key={column.ColumnName} style={{ ...backgroundColorStyle }}>
          {/* <th>
            {startIndex}
          </th> */}
          <th style={{ ...style, verticalAlign: 'middle', width: 200 }}>
            &nbsp;
            <IndentComponent level={level} columnHasChildren={columnHasChildren}>
              {`${column.ColumnName}`}
            </IndentComponent>
          </th>
          <td style={{ ...style, verticalAlign: 'middle', width: 250 }}>
            <ContentEditable
              html={
                this.state.flattedColumns[`${column.ColumnName}`] &&
                this.state.flattedColumns[`${column.ColumnName}`].DisplayText
                  ? this.state.flattedColumns[`${column.ColumnName}`].DisplayText
                  : ''
              } // innerHTML of the editable div
              disabled={true} // use true to disable editing
              onBlur={(event) => this.onChangeField(event.target.innerText, column, 'DisplayText')}
            />
          </td>

          {/*<td style={{ ...style, verticalAlign: 'middle', paddingLeft: 0, width: 50 }} className="text-center">
            <CustomInput
              id={`checkbox${column.ColumnName}`}
              type="checkbox"
              className="box"
              value={
                !!(
                  this.state.flattedColumns[`${column.ColumnName}`] &&
                  this.state.flattedColumns[`${column.ColumnName}`].DisplayInFormular
                )
              }
              checked={
                !!(
                  this.state.flattedColumns[`${column.ColumnName}`] &&
                  this.state.flattedColumns[`${column.ColumnName}`].DisplayInFormular
                )
              }
              onChange={(event) => this.onChangeField(event.target.checked, column, 'DisplayInFormular')}
              disabled={this.props.loading}
            />
            </td>*/}
          <td style={{ ...style, verticalAlign: 'middle', paddingLeft: 0, width: 50 }} className="text-center">
            {/* <FormGroup>
              <Label check> */}
            <CustomInput
              id={`checkboxRequired${column.ColumnName}`}
              type="checkbox"
              className="box"
              value={
                !!(
                  this.state.flattedColumns[`${column.ColumnName}`] &&
                  this.state.flattedColumns[`${column.ColumnName}`].RequirementValue
                )
              }
              checked={
                !!(
                  this.state.flattedColumns[`${column.ColumnName}`] &&
                  this.state.flattedColumns[`${column.ColumnName}`].RequirementValue
                )
              }
              onChange={(event) => this.onChangeField(event.target.checked, column, 'RequirementValue')}
              disabled={this.props.loading || dataColumnsDisable.includes(column.ColumnName)}
            />
            {/* </Label>
            </FormGroup> */}
          </td>
        </tr>
        {columnHasChildren
          ? column.SysSettingGrids.map((child, index) => {
              return this.renderRowsForColumn(child, level + 1, index, column.SysSettingGrids.length);
            })
          : null}
      </Fragment>
    ) : null;
  }

  renderRows(columns, level) {
    // console.log('renderRows', columns);
    if (Array.isArray(columns)) {
      return columns.map((column, index) => {
        return <Fragment key={index}>{this.renderRowsForColumn(column, level, index, columns.length)}</Fragment>;
      });
    } else {
      return this.renderRowsForColumn(columns, level, 0, 1);
    }
  }

  checkChangeFomulas = () => {
    const comulnsFormulasSaved = localStorage.getItem('flattedColumnsFormulas');
    const data = this.props.flattedColumns;
    const result = Object.keys(data).map((key) => data[key]);
    if (result && result.length > 0) {
      const columnsActived = result.filter((el) => {
        return el.RequirementValue === true;
      });
      const columnsFieldActived = columnsActived.map((el) => {
        return el.ColumnName;
      });
      const parseColumnsNameArrToString = columnsFieldActived.length ? columnsFieldActived.join('-') : '';
      //   console.log('data', parseColumnsNameArrToString);
      //   console.log('test', comulnsFormulasSaved);
      //   console.log('check', parseColumnsNameArrToString === comulnsFormulasSaved);
      const checkResultDeleteData = parseColumnsNameArrToString === comulnsFormulasSaved;
      return checkResultDeleteData;
    }
  };

  render() {
    // console.log('flattedColumns', this.props.flattedColumns);
    const a = this.checkChangeFomulas();
    const headerStyle = {
      className: 'text-center',
      style: {
        verticalAlign: 'middle',
        paddingTop: 0,
        paddingBottom: 0
      }
    };
    return (
      <React.Fragment>
        {this.renderModalConfirm()}
        <Modal
          backdrop='static'
          isOpen={this.props.isShowModal}
          className={'modal-primary modal-md ' + this.props.className}
          toggle={() => {
            this.props.handleCloseModal();
            this.props.backupColumn();
            this.setState({ operatedColumnName: '' });
          }}
          style={{ maxWidth: 700 }}
        >
          <OverlayWrapper active={this.props.saving}>
            <ModalHeader
              toggle={() => {
                this.props.handleCloseModal();
                this.props.backupColumn();
                this.setState({ operatedColumnName: '' });
              }}
            >
              Chọn các trường ảnh hưởng công thức
            </ModalHeader>
            <ModalBody>
              <Row>
                <Col xl={12}>
                  <Card>
                    <CardHeader>
                      <i className="fa fa-align-justify"></i> Danh sách cột cài đặt
                    </CardHeader>
                    <CardBody>
                      <Table bordered>
                        <thead>
                          <tr
                            style={{
                              backgroundColor: TABLE_HEADER_BACKGROUND_COLOR,
                              border: `1px solid #C8CED3`,
                              color: `${TABLE_HEADER_COLOR}`
                            }}
                          >
                            {/* <th {...headerStyle}>Số thứ tự</th> */}
                            <th {...headerStyle}>Tên vật lý</th>
                            <th {...headerStyle}>Tên hiển thị</th>
                            <th {...headerStyle}>Lựa chọn</th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* {this.props.permissions !== undefined
                        ? this.renderRows (this.props.permissionStore.data)
                        : ''} */}
                          {this.renderRows(this.props.columns, 1, 1)}
                        </tbody>
                      </Table>
                    </CardBody>
                  </Card>
                </Col>
                <ToastContainer
                  enableMultiContainer
                  containerId={'setupDialogNotificationToast'}
                  position={toast.POSITION.TOP_CENTER}
                />
              </Row>
            </ModalBody>
            <ModalFooter>
              <Button
                color="danger"
                onClick={() => {
                  this.props.handleCloseModal();
                  this.props.backupColumn();
                  this.setState({ operatedColumnName: '' });
                }}
              >
                <i className="fa fa-times"></i>&nbsp; Đóng
              </Button>
              <Button
                color="success"
                disabled={this.props.pristine || this.props.submitting}
                onClick={this.handleSubmit}
              >
                <i className="fa fa-save"></i>&nbsp;Lưu
              </Button>
            </ModalFooter>
          </OverlayWrapper>
        </Modal>
      </React.Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {
    test: state.setupDialogFormularStore,
    pristine: state.setupDialogFormularStore.pristine,
    sorted: state.setupDialogFormularStore.sorted,
    submitting: state.setupDialogFormularStore.submitting,
    columns: state.setupDialogFormularStore.columns,
    flattedColumns: state.setupDialogFormularStore.flattedColumns,
    alertMessage: state.setupDialogFormularStore.alertMessage,
    loading: state.setupDialogFormularStore.loading,
    saving: state.setupDialogFormularStore.saving,
    allFormulas: state.setupDialogFormularStore.allFormulas
  };
}

export default connect(mapStateToProps, {
  changeSetupFieldValueFormulas,
  updateSetupDialogFormulas,
  fetchSetupDialogColumnsFormulas,
  moveUpColumn,
  moveDownColumn,
  deleteDataFomulas,
  backupColumn
})(SetupDialogFormular);

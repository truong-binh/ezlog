import React, { Fragment } from 'react';
import ContentEditable from 'react-contenteditable';
import { connect } from 'react-redux';
import Select from 'react-select';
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
import {
  backupColumn,
  changeSetupFieldValue,
  fetchSetupDialogColumns,
  moveDownColumn,
  moveUpColumn,
  updateSetupDialog
} from 'actions/setupDialogAction';
import { convertFormulaOptionsToString, convertStringToFormulaOptions } from 'commons/setupDialogUtils';
import {
  levelColor,
  OPERATED_ITEM_COLOR,
  TABLE_HEADER_BACKGROUND_COLOR,
  TABLE_HEADER_COLOR,
  TIME_SHOW_ALERT_MESS
} from 'const/common';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { IndentComponent } from 'views/IndentComponent';
import { ArrowDownOutlined, ArrowUpOutlined, CloseOutlined, SaveOutlined } from '@ant-design/icons';

import TemplateFrom from './TemplateFrom';

import 'react-toastify/dist/ReactToastify.css';
import './style.css';

class SetupDialog extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      flattedColumns: {},
      operatedColumnName: '',
      openFom: false
    };
    // Drag state (không dùng setState để tránh re-render)
    this._drag = {
      active: false,
      startX: 0,
      startY: 0,
      origLeft: 0,
      origTop: 0
    };
    this._modalDialog = null;
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);
  }

  static getDerivedStateFromProps(props, state) {
    return {
      ...state,
      flattedColumns: props.flattedColumns
    };
  }

  // Khi modal mở: tìm .modal-dialog trong DOM và gắn drag
  componentDidUpdate(prevProps) {
    if (!prevProps.isShowModal && this.props.isShowModal) {
      // Đợi reactstrap render xong modal vào DOM
      setTimeout(() => this._attachDrag(), 100);
    }
    if (prevProps.isShowModal && !this.props.isShowModal) {
      this._detachDrag();
    }
  }

  componentWillUnmount() {
    this._detachDrag();
  }

  _attachDrag() {
    // Tìm .modal-dialog trong DOM (reactstrap render vào body)
    const dialog = document.querySelector('.modal-dialog');
    if (!dialog) return;
    this._modalDialog = dialog;

    // Đặt position absolute để có thể dùng left/top
    dialog.style.position = 'relative';
    dialog.style.margin = '1.75rem auto';

    // Tìm header và gắn mousedown
    const header = dialog.querySelector('.modal-header');
    if (header) {
      header.style.cursor = 'move';
      header.style.userSelect = 'none';
      header.addEventListener('mousedown', this._onMouseDown);
    }
  }

  _detachDrag() {
    document.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('mouseup', this._onMouseUp);
    if (this._modalDialog) {
      const header = this._modalDialog.querySelector('.modal-header');
      if (header) header.removeEventListener('mousedown', this._onMouseDown);
      this._modalDialog = null;
    }
  }

  _onMouseDown = (e) => {
    // Bỏ qua nếu click vào nút close (×)
    if (e.target.closest('.close') || e.target.closest('button')) return;

    const dialog = this._modalDialog;
    if (!dialog) return;

    const rect = dialog.getBoundingClientRect();
    this._drag.active = true;
    this._drag.startX = e.clientX;
    this._drag.startY = e.clientY;
    this._drag.origLeft = rect.left;
    this._drag.origTop = rect.top;

    // Chuyển sang position fixed để kéo tự do
    dialog.style.position = 'fixed';
    dialog.style.margin = '0';
    dialog.style.left = rect.left + 'px';
    dialog.style.top = rect.top + 'px';
    dialog.style.width = rect.width + 'px';

    document.addEventListener('mousemove', this._onMouseMove);
    document.addEventListener('mouseup', this._onMouseUp);
    e.preventDefault();
  };

  _onMouseMove(e) {
    if (!this._drag.active || !this._modalDialog) return;
    const dx = e.clientX - this._drag.startX;
    const dy = e.clientY - this._drag.startY;
    this._modalDialog.style.left = (this._drag.origLeft + dx) + 'px';
    this._modalDialog.style.top = (this._drag.origTop + dy) + 'px';
  }

  _onMouseUp() {
    this._drag.active = false;
    document.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('mouseup', this._onMouseUp);
  }

  onChangeField = (value, column, prop) => {
    this.props.changeSetupFieldValue(value, column, prop);
    this.setState({ operatedColumnName: column.ColumnName });
  };

  onMoveUp = (columnName) => {
    this.props.moveUpColumn(columnName);
    this.setState({ operatedColumnName: columnName });
  };

  onMoveDown = (columnName) => {
    this.props.moveDownColumn(columnName);
    this.setState({ operatedColumnName: columnName });
  };

  handleSubmit = () => {
    const dirtySetups = this.findDirtySetup();
    let sortedTree = [];
    if (this.props.sorted) {
      sortedTree = this.props.columns;
    }
    this.updateDirtySetup(dirtySetups, sortedTree);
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
      .updateSetupDialog(this.props.screenName, dirtySetups, columns)
      .then((res) => {
        toast.info(this.props.alertMessage, {
          containerId: 'setupDialogNotificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.props.handleCloseModal();
        this.props
          .fetchSetupDialogColumns(this.props.screenName)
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
    return backgroundColorStyle;
  };

  renderRowsForColumn(column, level, index, length) {
    const style = { padding: 0 };
    const columnHasChildren = !!(column && column.SysSettingGrids && column.SysSettingGrids.length > 0);
    const backgroundColorStyle = this.getColorStyle(level, columnHasChildren, column);
    return column.ColumnName ? (
      <Fragment key={column.ColumnName}>
        <tr key={column.ColumnName} style={{ ...backgroundColorStyle }}>
          <th style={{ ...style, verticalAlign: 'middle', width: 200 }}>
            &nbsp;
            <IndentComponent level={level} columnHasChildren={columnHasChildren}>
              {`${column.ColumnName}`}
            </IndentComponent>
          </th>
          <td style={{ ...style, verticalAlign: 'middle', width: 200, padding: 4 }}>
            <ContentEditable
              html={
                this.state.flattedColumns[`${column.ColumnName}`] &&
                this.state.flattedColumns[`${column.ColumnName}`].DisplayText
                  ? this.state.flattedColumns[`${column.ColumnName}`].DisplayText
                  : ''
              }
              disabled={this.props.loading}
              onBlur={(event) => this.onChangeField(event.target.innerText, column, 'DisplayText')}
            />
          </td>
          <td style={{ ...style, verticalAlign: 'middle', paddingLeft: 0, width: 100 }} className="text-center">
            <CustomInput
              id={`checkbox${column.ColumnName}`}
              type="checkbox"
              className="box"
              value={
                !!(
                  this.state.flattedColumns[`${column.ColumnName}`] &&
                  this.state.flattedColumns[`${column.ColumnName}`].DisplayStatus
                )
              }
              checked={
                !!(
                  this.state.flattedColumns[`${column.ColumnName}`] &&
                  this.state.flattedColumns[`${column.ColumnName}`].DisplayStatus
                )
              }
              onChange={(event) => this.onChangeField(event.target.checked, column, 'DisplayStatus')}
              disabled={this.props.loading || column.disableBtnCheckbox}
            />
          </td>
          <td style={{ ...style, verticalAlign: 'middle', width: 50, textAlign: 'center', padding: 4 }}>
            <ContentEditable
              html={`${
                this.state.flattedColumns[`${column.ColumnName}`] &&
                this.state.flattedColumns[`${column.ColumnName}`].Size
                  ? this.state.flattedColumns[`${column.ColumnName}`].Size
                  : ''
              }`}
              disabled={this.props.loading}
              onBlur={(event) => this.onChangeField(parseInt(event.target.innerText), column, 'Size')}
            />
          </td>
          <td style={{ ...style, verticalAlign: 'middle', width: 250, padding: 4 }}>
            {this.state.flattedColumns[`${column.ColumnName}`] &&
            this.state.flattedColumns[`${column.ColumnName}`].AllowFormula ? (
              <Select
                multi
                value={convertStringToFormulaOptions(this.state.flattedColumns[`${column.ColumnName}`].Formula)}
                onChange={(values) => this.onChangeField(convertFormulaOptionsToString(values), column, 'Formula')}
                options={this.props.allFormulas}
                placeholder="Chọn hàm tổng hợp"
                isClearable
              />
            ) : null}
          </td>
          <td style={{ ...style, verticalAlign: 'middle', width: 100 }} className="text-center">
            <Button
              className="button-action"
              onClick={() => this.onMoveUp(column.ColumnName)}
              color="warning"
              disabled={0 === index || this.props.loading || column.disableMoving}
            >
              <ArrowUpOutlined />
            </Button>
            <Button
              className="button-action"
              onClick={() => this.onMoveDown(column.ColumnName)}
              color="warning"
              disabled={index === length - 1 || this.props.loading || column.disableMoving}
            >
              <ArrowDownOutlined />
            </Button>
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
    if (Array.isArray(columns)) {
      return columns.map((column, index) => {
        return <Fragment key={index}>{this.renderRowsForColumn(column, level, index, columns.length)}</Fragment>;
      });
    } else {
      return this.renderRowsForColumn(columns, level, 0, 1);
    }
  }

  openFomTemplate = () => {
    this.setState({ openFom: !this.state.openFom });
  };

  render() {
    const headerStyle = {
      className: 'text-center',
      style: {
        verticalAlign: 'middle',
        paddingTop: 0,
        paddingBottom: 0
      }
    };

    return (
      <>
        <TemplateFrom
          screenName={this.props.screenName}
          data={this.state.flattedColumns}
          openFom={this.state.openFom}
          setOpenFom={this.openFomTemplate}
        />
        <Modal
          isOpen={this.props.isShowModal}
          className={'modal-lg' + this.props.className}
          toggle={() => {
            this.props.handleCloseModal();
            this.props.backupColumn();
          }}
          style={{ maxWidth: 1000 }}
        >
          <OverlayWrapper active={this.props.saving}>
            <ModalHeader
              toggle={() => {
                this.props.handleCloseModal();
                this.props.backupColumn();
                this.setState({ operatedColumnName: '' });
              }}
            >
              Chọn các trường hiển thị/in/xuất file
            </ModalHeader>
            <ModalBody className="modal-body">
              <Row>
                <Col xl={12}>
                  <Card>
                    <CardHeader className="modal-card-header">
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
                            <th {...headerStyle}>Tên vật lý</th>
                            <th {...headerStyle}>Tên hiển thị</th>
                            <th {...headerStyle}>Hiển thị/Ẩn</th>
                            <th {...headerStyle}>Độ dài</th>
                            <th {...headerStyle}>Hàm tổng hợp</th>
                            <th {...headerStyle}>Thứ tự</th>
                          </tr>
                        </thead>
                        <tbody>{this.renderRows(this.props.columns, 1, 1)}</tbody>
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
            <ModalFooter className="modal-footer">
              <Button
                className="btn-second"
                onClick={() => {
                  this.props.handleCloseModal();
                  this.props.backupColumn();
                  this.setState({ operatedColumnName: '' });
                }}
              >
                <CloseOutlined /> Đóng
              </Button>
              <Button
                className="btn-primary"
                disabled={this.props.pristine || this.props.submitting}
                onClick={this.handleSubmit}
              >
                <SaveOutlined /> Lưu
              </Button>
            </ModalFooter>
          </OverlayWrapper>
        </Modal>
      </>
    );
  }
}

function mapStateToProps(state) {
  return {
    pristine: state.setupDialogStore.pristine,
    sorted: state.setupDialogStore.sorted,
    submitting: state.setupDialogStore.submitting,
    columns: state.setupDialogStore.columns,
    flattedColumns: state.setupDialogStore.flattedColumns,
    alertMessage: state.setupDialogStore.alertMessage,
    loading: state.setupDialogStore.loading,
    saving: state.setupDialogStore.saving,
    allFormulas: state.setupDialogStore.allFormulas
  };
}

export default connect(mapStateToProps, {
  changeSetupFieldValue,
  updateSetupDialog,
  fetchSetupDialogColumns,
  moveUpColumn,
  moveDownColumn,
  backupColumn
})(SetupDialog);
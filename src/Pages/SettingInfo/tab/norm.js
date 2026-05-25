import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Input, Row } from 'reactstrap';
import { CCardBody, CCol, CNav, CNavItem, CNavLink, CRow, CTabContent, CTabPane, CTabs } from '@coreui/react';
import { updateShowAlert } from "actions";
import {
  changeFields,
  changeInputNorm,
  changeKeyCaculator,
  changeNoteNorm,
  changeRemoveInputNorm,
  changeTypeInput,
  changeValueInput,
  getDataNormSetting,
  removeItem,
  removeTypeInput,
  updateDataNormSetting
} from 'actions/norm/NormSetting';
import { dispatchFunctionMap } from 'commons/utils';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import CustomAlert from 'views/CustomAlert';
import CodeEditorsFormulas from 'views/Editors/CodeEditorsFomulas/CodeEditors';

import 'Pages/SettingInfo/style.css';
// const keyValidNormInputs = [
//   'Enter',
//   'Control',
//   'Meta',
//   'Alt',
//   'ContextMenu',
//   'ArrowUp',
//   'ArrowDown',
//   'ArrowLeft',
//   'ArrowRight',
//   'Shift'
// ];
// const keySpecialsList = [',', '-', '+', '/', '*', '(', ')', '%'];
// const keyAccessInputs = ['.', '%', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'Backspace'];
class NormSetting extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      active: 0,
      key: '',
      typeSelect: { recipeOil: '', recipeCost: '', recipeCostRelity: '', recipeRouteCost: '' },
      valueTextInput: '',
      defaultValueInput: '',
      keySpecials: { recipeOil: '', recipeCost: '', recipeCostRelity: '', recipeRouteCost: '' },
      renderAlert: false
    };
  }

  setActive(index) {
    this.setState({ active: index });
  }

  onClickField = (item, tab, index) => {
    this.props.changeInputNorm({ type: 'column', value: item.ColumnName, index: index });
  };

  changeNote = (e, index) => {
    console.log(e.target.value);
    this.props.changeNoteNorm({ content: e.target.value, type: this.state.active, index: index });
  };

  onSubmit = () => {
    const { tabs } = this.props;
    const dataSubmit = tabs.map((el) => {
      return {
        ...el,
        Id: el.Id,
        SortIndex: el.SortIndex,
        Name: el.Name,
        Abbr: el.Abbr,
        Formular: el.Formular,
        Description: el.Description,
        ModifiedBy: el.ModifiedBy
      };
    });
    this.props.updateDataNormSetting(dataSubmit);
  };

  changeValueFomular = (e, index) => {
    // console.log('test value ', e);
    // this.props.changeInputNorm({ type: 'field', value: e.target.value, index: index });
    this.props.changeInputNorm({ type: 'field', value: e, index: index });
  };

  componentDidMount() {
    this.props.getDataNormSetting('');
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.reload !== nextProps.reload) {
      this.props.getDataNormSetting('');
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

  renderShowAlert() {
    return (
      <React.Fragment>
        {this.state.renderAlert ? <CustomAlert type={this.props.typeMessage} message={this.props.message} /> : null}
      </React.Fragment>
    );
  }

  render() {
    const { tabs } = this.props;
    // console.log('🚀 ~ file: norm.js ~ line 126 ~ NormSetting ~ render ~ tabs', tabs);
    const tabsRender = tabs.map((el) => {
      return {
        ...el,
        Description: el.Description !== null ? el.Description : '',
        Formular: el.Formular !== null ? el.Formular : ''
      };
    });
    return (
      <div>
        {this.renderShowAlert()}
        <CRow>
          <CCol xs="12" md="12" className="mb-4">
            <CCardBody>
              <CTabs activeTab={this.state.active} onActiveTabChange={(idx) => this.setActive(idx)}>
                <CNav variant="tabs">
                  {tabsRender.map((el, i) => {
                    return (
                      <CNavItem key={i}>
                        <CNavLink>{el.DisplayName}</CNavLink>
                      </CNavItem>
                    );
                  })}
                </CNav>
                <CTabContent>
                  {tabsRender.map((item, j) => {
                    return (
                      <CTabPane key={j}>
                        <Row>
                          {/*<Col className=" mt-1">
                            <p>Các trường phụ thuộc</p>
                            <Table striped hover bordered>
                              <thead>
                                <tr>
                                  <th>STT</th>
                                  <th>Trường</th>
                                </tr>
                              </thead>
                              <tbody>
                                {item.Columns.map((el, i) => {
                                  return (
                                    <tr key={i}>
                                      <th scope="row">{i + 1}</th>
                                      <td className="cus-td-field" onClick={() => this.onClickField(el, item, j)}>
                                        {el.DisplayText}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </Table>
                            </Col>*/}
                          {/*<p>align-self-center</p>*/}
                          <Col className="mt-1">
                            {/*<Row>
                              <p>Nhập công thức</p>
                              <Input
                                type="textarea"
                                value={tabsRender[j].Formular}
                                // onKeyDown={(e) => this.onChangeValueNormInput(e, j)}
                                onChange={(e) => this.changeValueFomular(e, j)}
                                placeholder="Nhập công thức"
                                rows={10}
                                // disabled={item.Columns.length > 0 ? false : true}
                              />
                            </Row>*/}
                            <Row>
                              <CodeEditorsFormulas
                                value={tabsRender[j].Formular}
                                // onChange={(e) => this.changeValueFomular(e, j)}
                                changeValueCode={(e) => this.changeValueFomular(e, j)}
                              />
                            </Row>
                            <Row className="mt-1">
                              <p>Ghi chú công thức</p>
                              <Input
                                type="textarea"
                                value={tabsRender[j].Description}
                                placeholder="Ghi chú công thức"
                                onChange={(e) => this.changeNote(e, j)}
                              />
                            </Row>
                          </Col>
                        </Row>
                      </CTabPane>
                    );
                  })}
                </CTabContent>
              </CTabs>
              <div className="text-center mt-3">
                <Button
                  color="primary"
                  disabled={this.props.messageInput === '' ? false : true}
                  onClick={this.onSubmit}
                >
                  <i className="fa fa-floppy-o"></i>Cập nhật
                </Button>
              </div>
            </CCardBody>
          </CCol>
        </CRow>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  listState: state.normSettingStore,
  recipeOil: state.normSettingStore.recipeOil,
  recipeCost: state.normSettingStore.recipeCost,
  recipeCostRelity: state.normSettingStore.recipeCostRelity,
  recipeRouteCost: state.normSettingStore.recipeRouteCost,
  typeInputrecipeOil: state.normSettingStore.typeInputrecipeOil,
  typeInputrecipeCost: state.normSettingStore.typeInputrecipeCost,
  typeInputrecipeCostRelity: state.normSettingStore.typeInputrecipeCostRelity,
  typeInputrecipeRouteCost: state.normSettingStore.typeInputrecipeRouteCost,
  messageInput: state.normSettingStore.messageInput,
  note: state.normSettingStore.note,
  contentNorm: state.normSettingStore.contentNorm,
  tabs: state.normSettingStore.tabs,
  reload: state.normSettingStore.reload,
  loading: state.normSettingStore.loading,
  typeMessage: state.normSettingStore.typeMessage,
  isShowMessage: state.normSettingStore.isShowMessage,
  message: state.normSettingStore.message

  //   typeMessage: state.normSettingStore.typeMessage,
  //   message: state.normSettingStore.message,
  //   isShowMessage: state.normSettingStore.isShowMessage,
  //   dataItems: state.normSettingStore.dataItems
});

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    changeFields,
    changeValueInput,
    actionchangeKeyCaculator: changeKeyCaculator,
    actionRemoveItem: removeItem,
    changeTypeInput,
    removeTypeInput,
    changeNoteNorm,
    changeInputNorm,
    changeRemoveInputNorm,
    getDataNormSetting,
    updateDataNormSetting,
    updateShowAlert
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(NormSetting);

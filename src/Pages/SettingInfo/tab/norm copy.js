import React from 'react';
import { connect } from 'react-redux';
import { Button,Col, Input, Row, Table } from 'reactstrap';
import { CCardBody, CCol, CNav, CNavItem, CNavLink, CRow, CTabContent, CTabPane, CTabs } from '@coreui/react';
import {
  changeFields,
  changeKeyCaculator,
  changeNoteNorm,
  changeTypeInput,
  changeValueInput,
  removeItem,
  removeTypeInput} from 'actions/norm/NormSetting';
import { checkInputParenthesesFirst } from 'Pages/SettingInfo/components/normCommons';
import { dataKeyCaculators,fields, tabs } from 'Pages/SettingInfo/data';
import CodeEditors from 'views/Editors/CodeEditorsNorm/CodeEditors';

import 'Pages/SettingInfo/style.css';
// const keyValidNormInputs = [',', '-', '+', '/', '*', '(', ')', '%', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const keySpecialsList = [',', '-', '+', '/', '*', '(', ')', '%'];
const keyAccessInputs = ['.', '%', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'Backspace'];
class NormSetting extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      active: 0,
      key: '',
      typeSelect: { recipeOil: '', recipeCost: '', recipeCostRelity: '', recipeRouteCost: '' },
      valueTextInput: '',
      defaultValueInput: '',
      keySpecials: { recipeOil: '', recipeCost: '', recipeCostRelity: '', recipeRouteCost: '' }
    };
  }

  setActive(index) {
    this.setState({ active: index });
  }

  onClickField = (item, tab) => {
    const { typeSelect, keySpecials } = this.state;
    const dataTypeProps = this.props[`typeInput${tab.index}`];
    if (dataTypeProps[dataTypeProps.length - 1] === 'select') {
      return;
    } else {
      this.props.changeFields({ item, type: this.state.active, typeField: 'select' });
      this.props.changeTypeInput({ type: 'select', tab: tab.index });
    }
    this.setState({
      keySpecials: { ...keySpecials, [tab.index]: null },
      typeSelect: { ...typeSelect, [tab.index]: 'select' }
    });
  };

  changeKeyCaculator = (item, tab) => {
    const { keySpecials, typeSelect } = this.state;
    const dataTypeProps = this.props[`typeInput${tab.index}`];
    const accessInputKey = checkInputParenthesesFirst(
      dataTypeProps[dataTypeProps.length - 1],
      keySpecials[`${tab.index}`],
      item.index,
      dataTypeProps,
      this.props[`${tab.index}`]
    );
    if (accessInputKey === false) {
      return;
    } else {
      this.props.actionchangeKeyCaculator({ data: item.index, type: this.state.active, typeField: 'select' });
      this.props.changeTypeInput({ type: 'caculator', tab: tab.index });
      this.setState({
        keySpecials: { ...keySpecials, [tab.index]: item.index },
        typeSelect: { ...typeSelect, [tab.index]: 'caculator' }
      });
    }
  };

  changeNote = (e) => {
    console.log(e.target.value);
    this.props.changeNoteNorm({ content: e.target.value, type: this.state.active });
  };

  onKeyDownInput = (event, tab) => {
    const { typeSelect } = this.state;
    if (!keyAccessInputs.includes(event.key)) {
      if (event.key === 'Enter' && this.props.messageInput === '') {
        this.props.changeValueInput({ type: this.state.active, value: this.state.valueTextInput, key: 'Enter' });
        this.setState({ valueTextInput: '', typeSelect: { ...typeSelect, [tab.index]: 'select' } });
        this.props.changeTypeInput({ type: 'select', tab: tab.index });
      } else {
        event.preventDefault();
      }
    }
  };

  onChangeTextInput = (event, tab) => {
    this.props.changeValueInput({ type: this.state.active, value: event.target.value, key: '' });
    this.setState({ valueTextInput: event.target.value, defaultValueInput: event.target.value });
  };

  removeItem = (field, index, tab) => {
    const { keySpecials, typeSelect } = this.state;
    this.props.actionRemoveItem({ index: index, type: this.state.active });
    this.props.removeTypeInput({ index: index, type: this.state.active });
    const propsDataItem = this.props[`${tab.index}`];
    this.setState({
      keySpecials: {
        ...keySpecials,
        [tab.index]: keySpecials[`${tab.index}`] === null ? propsDataItem[index - 1] : null
      },
      typeSelect: { ...typeSelect, [tab.index]: typeSelect[`${tab.index}`] === 'select' ? 'caculator' : 'select' }
    });
  };

  onSubmit = () => {
    const { recipeCost, recipeCostRelity, recipeOil, recipeRouteCost, note } = this.props;
    const dataJson = [
      {
        title: 'recipeCost',
        norm: recipeCost.join().replaceAll(',', ''),
        note: note.recipeCost
      },
      {
        title: 'recipeCostRelity',
        norm: recipeCostRelity.join().replaceAll(',', ''),
        note: note.recipeCostRelity
      },
      {
        title: 'recipeOil',
        norm: recipeOil.join().replaceAll(',', ''),
        note: note.recipeOil
      },
      {
        title: 'recipeRouteCost',
        norm: recipeRouteCost.join().replaceAll(',', ''),
        note: note.recipeRouteCost
      }
    ];
  };

  testExecute = (string) => {};

  render() {
    console.log('state', this.props.listState);
    return (
      <div>
        <CRow>
          <CCol xs="12" md="12" className="mb-4">
            <CCardBody>
              <CTabs activeTab={this.state.active} onActiveTabChange={(idx) => this.setActive(idx)}>
                <CNav variant="tabs">
                  <CNavItem>
                    <CNavLink>Định mức dầu</CNavLink>
                  </CNavItem>
                  <CNavItem>
                    <CNavLink>Cước VCHĐ</CNavLink>
                  </CNavItem>
                  <CNavItem>
                    <CNavLink>Cước VCTT</CNavLink>
                  </CNavItem>
                  <CNavItem>
                    <CNavLink>Tiền đường</CNavLink>
                  </CNavItem>
                </CNav>
                <CTabContent>
                  {tabs.map((item, j) => {
                    return (
                      <CTabPane key={j}>
                        <Row>
                          <Col className="align-self-center">
                            <Table striped hover bordered>
                              <thead>
                                <tr>
                                  <th>STT</th>
                                  <th>Trường</th>
                                </tr>
                              </thead>
                              <tbody>
                                {fields.map((el, i) => {
                                  const dataPropsType = this.props[`typeInput${item.index}`];
                                  return (
                                    <tr key={i}>
                                      <th scope="row">{i + 1}</th>
                                      {el.index === 'Number' ? (
                                        <td>
                                          <Input
                                            type="text"
                                            placeholder="Nhập định mức"
                                            value={this.state.valueTextInput}
                                            onKeyDown={(e) => this.onKeyDownInput(e, item)}
                                            onChange={(e) => this.onChangeTextInput(e, item)}
                                            disabled={
                                              dataPropsType[dataPropsType.length - 1] === 'select' ? true : false
                                            }
                                          />
                                          <p className="text-danger">
                                            {this.props.messageInput !== '' ? this.props.messageInput : ''}
                                          </p>
                                        </td>
                                      ) : (
                                        <td className="cus-td-field" onClick={() => this.onClickField(el, item)}>
                                          {el.lable}
                                        </td>
                                      )}
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </Table>
                          </Col>
                          <Col className="align-self-center">
                            <Row>
                              <Table bordered>
                                <tbody>
                                  {dataKeyCaculators.map((el, i) => (
                                    <tr key={i}>
                                      {el.data.map((keyCaculator, j) => (
                                        <td
                                          onClick={() => this.changeKeyCaculator(keyCaculator, item)}
                                          key={j}
                                          className="hover-td"
                                        >
                                          {keyCaculator.key}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
                            </Row>
                            <Row>
                              <Col md="4">
                                <div>Định mức = </div>
                              </Col>
                              <Col md="8">
                                {this.props[`${item.index}`].map((field, l) => (
                                  <Row
                                    key={l}
                                    className={l === 0 ? 'row custom-div-norm ml-3' : 'row custom-div-norm ml-3 mt-2'}
                                  >
                                    <Col md="9" className=" align-self-center">
                                      {field}
                                    </Col>
                                    <Col md="3" className="align-self-center">
                                      {l === this.props[`${item.index}`].length - 1 ? (
                                        <i
                                          className="custom-btn-remove fa fa-trash"
                                          onClick={() => this.removeItem(field, l, item)}
                                        ></i>
                                      ) : null}
                                    </Col>
                                  </Row>
                                ))}
                              </Col>
                              {/*<Input
                                type="textarea"
                                value={[`${this.props[item.index]}`]}
                                onKeyDown={(e) => this.onChangeValueNormInput(e)}
                              />*/}
                            </Row>
                            <Row className="mt-5">
                              <Input
                                type="textarea"
                                placeholder="Ghi chú công thức"
                                onChange={(e) => this.changeNote(e)}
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
                  Cập nhật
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
  note: state.normSettingStore.note

  //   typeMessage: state.normSettingStore.typeMessage,
  //   message: state.normSettingStore.message,
  //   isShowMessage: state.normSettingStore.isShowMessage,
  //   dataItems: state.normSettingStore.dataItems
});

const mapDispatchToProps = (dispatch) => {
  return {
    changeFields: (data) => {
      dispatch(changeFields(data));
    },
    changeValueInput: (data) => {
      dispatch(changeValueInput(data));
    },
    actionchangeKeyCaculator: (value) => {
      dispatch(changeKeyCaculator(value));
    },
    actionRemoveItem: (value) => {
      dispatch(removeItem(value));
    },
    changeTypeInput: (value) => {
      dispatch(changeTypeInput(value));
    },
    removeTypeInput: (value) => {
      dispatch(removeTypeInput(value));
    },
    changeNoteNorm: (value) => {
      dispatch(changeNoteNorm(value));
    }
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(NormSetting);

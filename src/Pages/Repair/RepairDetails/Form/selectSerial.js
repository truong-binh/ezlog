import React from 'react';
import { connect } from 'react-redux';
import { Button, FormGroup, Table } from 'reactstrap';
import { getListSparepartBySparepartInfo } from 'actions/repair/sparepartDetail';
import { actionGetSparePartPerPage, updateSerialSelected } from 'actions/repair/sparePartsManagement';
import { dispatchFunctionMap } from 'commons/utils';
import { OverlayWrapper } from 'views/ConditionalWrapper';

import 'Pages/Repair/RepairDetails/styles.css';
// const data = [
//   {
//     lable: 'Lốp sau',
//     value: '256236523'
//   },
//   {
//     lable: 'Lốp sau',
//     value: '256236523'
//   },
//   {
//     lable: 'Lốp sau',
//     value: '256236523'
//   },
//   {
//     lable: 'Lốp sau',
//     value: '256236523'
//   },
//   {
//     lable: 'Lốp sau',
//     value: '256236523'
//   },
//   {
//     lable: 'Lốp sau',
//     value: '256236523'
//   },
//   {
//     lable: 'Lốp sau',
//     value: '256236523'
//   }
// ];

class SelectSerialForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {},
      dataWithStyleRows: [],
      serialValue: ''
    };
  }

  componentDidMount() {
    // const { sparePartId } = this.props;
    this.props.getSparePartPerPage(1, 20);
    // this.props.getListSparepartBySparepartInfo(sparePartId)
  }

  componentWillReceiveProps(nextProps) {
    if (
      nextProps.SparePartPerPage !== this.props.SparePartPerPage &&
      nextProps.SparePartPerPage.dataPerPage !== this.props.SparePartPerPage.dataPerPage
    ) {
      const dataNewest = nextProps.SparePartPerPage;
      const dataRenderStyles =
        dataNewest && dataNewest.dataPerPage && dataNewest.dataPerPage.data && dataNewest.dataPerPage.data.data
          ? dataNewest.dataPerPage.data.data
          : [];
      //init style for list serial
      const mapDataWithStyles = dataRenderStyles.map((el) => {
        return {
          ...el,
          selected: false
        };
      });
      //check has serial selected and init style row
      const serialSelected = this.checkHasSerialSelected(mapDataWithStyles);
      const hasSerialSelected = serialSelected.isHasSerial;
      const indexSerialSelected = serialSelected.index;

      if (hasSerialSelected) {
        const mapDataWithStylesCopied = [...mapDataWithStyles];
        mapDataWithStylesCopied.splice(indexSerialSelected, 0, {
          ...mapDataWithStyles[indexSerialSelected],
          selected: true
        });
        const initStyleSerialSelected = mapDataWithStylesCopied;
        this.setState({ dataWithStyleRows: initStyleSerialSelected });
      } else {
        this.setState({ dataWithStyleRows: mapDataWithStyles });
      }
    }
  }

  checkHasSerialSelected = (data) => {
    const { value } = this.props;
    const serialSelected = value && value.SerialNo ? parseInt(value.SerialNo) : '';
    const serialSelectd = data.find((el) => {
      return el.Id === serialSelected;
    });
    const indexSerialSelected = data.findIndex((el) => {
      return el.Id === serialSelected;
    });
    const check = serialSelectd ? true : false;
    const result = { isHasSerial: check, index: indexSerialSelected };
    return result;
  };

  onClickRow(item, index) {
    // $('.select-serial tr').click(function () {
    //   var selected = $(this).hasClass('rowselected');
    //   $('.select-serial tr').removeClass('rowselected');
    //   if (!selected) $(this).addClass('rowselected');
    // });
    const { dataWithStyleRows } = this.state;
    const itemSelected = dataWithStyleRows[index];
    const arrayItemNotSelect = dataWithStyleRows.filter((el) => {
      return el.Id !== itemSelected.Id;
    });
    const updateStylesItemSelected = { ...itemSelected, selected: true };
    const updateStylesItemNotSelect = arrayItemNotSelect.map((el) => {
      return { ...el, selected: false };
    });
    const itemNotSelectsCopied = [...updateStylesItemNotSelect];
    itemNotSelectsCopied.splice(index, 0, updateStylesItemSelected);
    const dataUpdated = [...itemNotSelectsCopied];
    this.setState({ dataWithStyleRows: dataUpdated, serialValue: item.Id });
  }

  onSave() {
    this.props.updateSerialSelected(this.state.serialValue);
    this.props.handleCloseModalSelect();
  }

  render() {
    const { dataWithStyleRows } = this.state;
    return (
      <OverlayWrapper active={this.props.loading}>
        <Table bordered className="select-serial">
          <thead>
            <tr>
              <th>STT</th>
              <th>Tên phụ tùng</th>
              <th>Serial</th>
            </tr>
          </thead>
          {dataWithStyleRows && dataWithStyleRows.length > 0 ? (
            <React.Fragment>
              <tbody>
                {dataWithStyleRows.map((el, i) => {
                  return (
                    <React.Fragment key={i}>
                      <tr
                        onClick={() => this.onClickRow(el, i)}
                        key={i}
                        className={el.selected === true ? 'rowselected' : ''}
                      >
                        <th scope="row">{i + 1}</th>
                        <td>{el.SparePartName}</td>
                        <td>{el.RepairFee}</td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </React.Fragment>
          ) : (
            <React.Fragment></React.Fragment>
          )}
        </Table>
        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" color="success" onClick={() => this.onSave()}>
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right ml-2"
            color="secondary"
            onClick={() => this.props.handleCloseModalSelect()}
          >
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </OverlayWrapper>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    ...state,
    SparePartPerPage: state.SparePartStore,
    loading: state.SparePartStore.isLoading
  };
};

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    // getAllSparePart: actionGetAllSparePart,
    getSparePartPerPage: actionGetSparePartPerPage,
    updateSerialSelected: updateSerialSelected,
    getListSparepartBySparepartInfo: getListSparepartBySparepartInfo
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(SelectSerialForm);

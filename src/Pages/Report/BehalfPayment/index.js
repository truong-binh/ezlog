import React, { Fragment } from "react";
import { connect } from 'react-redux';
import { formatNumberToReadableString } from "commons/MathUtils";
import { datetimeToDate } from "commons/utils";
import ReportForm from "Pages/Report/Form";

class BehalfPayment extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // exportDropDownOpen: false,
      // isShowModelDetail: false,
      title: 'Báo cáo chi phí chi hộ',
      screenName: 'BehalfPayment',
      reportUrl: '/paymentonbehalfreport',
      searchUrl: '/paymentonbehalfreport',
      reportTitle: 'Báo cáo chi hộ nộp hộ',
      tableTitle: 'Bảng thu hộ nộp hộ',
      searchPlaceHolder: 'Nhập thông tin lô hàng'
    };
  }

  render() {
    return (
      <Fragment>
        <ReportForm title={this.state.title}
          screenName={this.state.screenName}
          reportUrl={this.state.reportUrl}
          searchUrl={this.state.searchUrl}
          reportTitle={this.state.reportTitle}
          tableTitle={this.state.tableTitle}
          searchPlaceHolder={this.state.searchPlaceHolder}
          makeAdditionalDataFunc={(item, index, pagination, ...params) => {
            const result = {};
            result.STT = (pagination.pageNo - 1) * pagination.pageSize + index + 1;
            // console.log('result', result);
            return result;
          }}
          mapReport={{
            LiftOnOffGoods: formatNumberToReadableString,
            LiftOnOffCont: formatNumberToReadableString,
            LiftOnOffQuarantine: formatNumberToReadableString,
            TerminalHandlingCharge: formatNumberToReadableString,
            HandlingFee: formatNumberToReadableString,
            DocumentationFee: formatNumberToReadableString,
            DeliveryOrderFee: formatNumberToReadableString,
            SealFee: formatNumberToReadableString,
            ContainerImbalanceCharge: formatNumberToReadableString,
            CleaningContainerFee: formatNumberToReadableString,
            ServiceChargeImports: formatNumberToReadableString,
            Demurrage: formatNumberToReadableString,
            ContainerReturnFee: formatNumberToReadableString,
            Storage: formatNumberToReadableString,
            ElectronicCustomsDeclarationsFee: formatNumberToReadableString,
            UsingInfrastructure: formatNumberToReadableString,
            ReceivingQuarantineRecordFee: formatNumberToReadableString,
            QuarantineMechanismFee: formatNumberToReadableString,
            ReceivingDocumentsQuarantine: formatNumberToReadableString,
            GeneralDepartemntCV: formatNumberToReadableString,
            CustomsDepotSealcuttingDocument: formatNumberToReadableString,
            LiftOffSealCutting: formatNumberToReadableString,
            CustomsGetDeclaration: formatNumberToReadableString,
            CustomsOpenDeclaration: formatNumberToReadableString,
            StorageSupervisionCustomsFee: formatNumberToReadableString,
            SupervisionCustoms: formatNumberToReadableString,
            VeterinaryandCustomsAdditionalCost: formatNumberToReadableString,
            VeterinaryApplicationFee: formatNumberToReadableString,
            StorageandDeliveryCustoms: formatNumberToReadableString,
            VeterinaryAdditionalCost: formatNumberToReadableString,
            GoodsInspectionAdditionalCost: formatNumberToReadableString,
            SealCuttingDocumentSupervisionCustoms: formatNumberToReadableString,
            ScannerPortCustoms: formatNumberToReadableString,
            SealAdditionalCost: formatNumberToReadableString,
            VeterinaryandDeclarationformOpen: formatNumberToReadableString,
            ContainerSelectionFee: formatNumberToReadableString,
            DepotExchange: formatNumberToReadableString,
            ClearanceFee: formatNumberToReadableString,
            DeclarationformCorrection: formatNumberToReadableString,
            PortChangedorReturnedGoods: formatNumberToReadableString,
            InspectionChangeFee: formatNumberToReadableString,
            SettlementDate: datetimeToDate
          }} />
      </Fragment>
    );
  }
}

function mapStateToProps(state) {
  return {

  }
}

export default connect(mapStateToProps, { })(BehalfPayment);

import React from 'react';
import { composeDriverName, mapValueToFieldReport } from 'commons/utils';
import QRCode from 'qrcode.react';

import 'Pages/EmployessManagment/style.css';
class ShareInfo extends React.Component {
  downloadQR = () => {
    const canvas = document.getElementById('qrcode');
    const pngUrl = canvas.toDataURL('image/png').replace('image/png', 'image/octet-stream');
    let downloadLink = document.createElement('a');
    downloadLink.href = pngUrl;
    downloadLink.download = 'qr.png';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  initQRLocation(values, companyInfo) {
    const { Email: email, EmployeeCode: id, JobPositionName: department } = values;
    const name = composeDriverName(values);
    const avatar = values?.ProfileImageDetail?.Url ?? null;
    const phoneNumber = values?.PhoneNumber[0] ?? null;
    let dataImgs = mapValueToFieldReport(companyInfo, 'Report_Company_Url_Logo');
    let companyName = mapValueToFieldReport(companyInfo, 'Report_Company_Name');
    let address = mapValueToFieldReport(companyInfo, 'Report_Company_Address');
    let hotline = mapValueToFieldReport(companyInfo, 'Report_Company_Phone');
    const params = {
      phone: phoneNumber,
      email: email,
      image: avatar,
      name: name,
      department: department,
      address: address ?? null,
      hotline: hotline ?? null,
      companyName: companyName ?? null,
      logoCompany: null,
      id: id
    };
    const href = window.location.href;
    const domain = href.substring(0, href.indexOf('/commons/employess'));
    const paramsUrl = new URLSearchParams();
    Object.keys(params).forEach((el) => {
      if (params[el]) {
        paramsUrl.append(el, params[el]);
      }
    });
    const decodeParams = window.btoa(paramsUrl.toString());
    const newUrl = `${domain}/user-card-info?data=${decodeParams}`;
    console.log('🚀 ~ file: detail.js ~ line 33 ~ ShareInfo ~ initQRLocation ~ newUrl', newUrl);
    return newUrl;
  }
  render() {
    const { value, companyInfo } = this.props;
    const qrUrl = this.initQRLocation(value, companyInfo);
    return (
      <div style={{ flexDirection: 'column', justifyContent: 'center', alignItems: 'center', display: 'flex' }}>
        <QRCode id="qrcode" value={qrUrl} size={200} level={'H'} includeMargin={true} />
        <br />
        <a onClick={this.downloadQR}> Download QR </a>
      </div>
    );
  }
}

export default ShareInfo;

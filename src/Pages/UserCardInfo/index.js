import React from "react";
import QRCode from "qrcode.react";
const companyLogoDefault =
  "https://data.timvieclam.asia/haiphongjob/companies/2021/08/30/origin_2021-08-30-163030628257134t%E1%BA%A3i%20xu%E1%BB%91ng.png";
const avatarDefault =
  "https://cdn1.vectorstock.com/i/1000x1000/23/70/man-avatar-icon-flat-vector-19152370.jpg";

class UserCardInfo extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoadAvatarError: false,
    };
  }

  downloadQR = () => {
    const canvas = document.getElementById("qrcode");
    const pngUrl = canvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");
    let downloadLink = document.createElement("a");
    downloadLink.href = pngUrl;
    downloadLink.download = "qr.png";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  getParams() {
    const href = window.location.href;
    const url = window.location.search;
    const params = new URLSearchParams(url);
    const data = params.get("data");
    const prefixUrlIndex = href.indexOf("?");
    const newPrefixUrl = href.substring(0, prefixUrlIndex);
    const encodeUrl = window.atob(data);
    const newUrl = `${newPrefixUrl}&&${encodeUrl}`;

    const paramsParse = new URLSearchParams(newUrl);
    let paramsSearch = {};
    const fields = [
      "phone",
      "email",
      "image",
      "name",
      "department",
      "address",
      "hotline",
      "companyName",
      "logoCompany",
      "id",
    ];
    fields.forEach((el) => {
      if (paramsParse.get(el)) {
        paramsSearch[el] = paramsParse.get(el);
      }
    });

    return paramsSearch;
  }
  render() {
    const { isLoadAvatarError } = this.state;
    const params = this.getParams();
    const href = window.location.href;
    const avatarUrlFromParams = params?.image
      ? `${import.meta.env.REACT_APP_HOST_URL}/${params.image}`
      : avatarDefault;
    const avatarUrl = isLoadAvatarError ? avatarDefault : avatarUrlFromParams;
    return (
      <div className="container">
        <div className="row card-user-container">
          <div className="col-md-3 col-sm-6 col-xs-8 card-user-item">
            <div className="header">
              <img src={params?.logoCompany ?? companyLogoDefault} />
              <marquee>
                <span className="header-title">
                  {params?.companyName ?? ""}
                </span>
              </marquee>
            </div>

            <div className="card__avatar">
              <img
                src={avatarUrl}
                onError={() => this.setState({ isLoadAvatarError: true })}
              />
            </div>
            <h3 className="user">{params?.name ?? "Nguyễn Văn A"}</h3>
            <h5>{params?.department ?? "IT"}</h5>
            <div className="info">
              <h6>
                <i className="fa fa-id-card" aria-hidden="true"></i>{" "}
                {params?.id ?? "_"}
              </h6>
              <h6>
                <i className="fa fa-envelope" aria-hidden="true"></i>{" "}
                {params?.email ?? "_"}
              </h6>
              <h6>
                <i className="fa fa-phone" aria-hidden="true"></i>{" "}
                {params?.phone ?? "_"}
              </h6>
            </div>
            <div className="footer">
              {params?.address && (
                <h6 className="addess">{params?.address ?? "_"}</h6>
              )}
              {params?.hotline && <h6>Hotline {params?.hotline ?? "_"}</h6>}
            </div>
          </div>
          <div className="col-md-3 col-sm-6 col-xs-8 card-user-item qr">
            <QRCode
              id="qrcode"
              value={href}
              size={200}
              level={"H"}
              includeMargin={true}
            />
            <br />
            <a onClick={this.downloadQR}> Download QR </a>
          </div>
        </div>
      </div>
    );
  }
}

export default UserCardInfo;

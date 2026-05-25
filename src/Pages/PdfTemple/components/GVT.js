import React from 'react';

function GVT(props) {
  return (
    <div style={{ width: props?.width, height: props?.height }} className="flex flex-column p-6">
      <div style={{ display: 'flex' }}>
        <div>
          <img src={props?.imgUrl} alt="Logo" />
        </div>
        <div>
          <h2>{props?.companyName}</h2>
          <p>Địa chỉ : {props?.address}</p>
          <p>Mã số thuế : {props?.taxCode}</p>
        </div>
      </div>
      <div className="text-center">
        <h2>
          <b>GIẤY VẬN TẢI</b>
        </h2>
        <h2>
          <b> BIÊN BẢN GIAO NHẬN HÀNG HÓA</b>
        </h2>
        <p>Số....../GP-VTK Có giá trị đến...../...../.....</p>
      </div>
      <div id="GVT" className="w-full">
        <table className="boder-solid boder-1 w-full p-2">
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>1. Thông tin về đơn vị vận tải</b>
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>Thông tin về người lái xe</b>
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              CÔNG TY{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Họ tên lái xe:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}></td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Giấy phép lái xe:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              ĐT:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Số ĐT liên hệ:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>3. Thông tin về người thuê vận chuyển</b>
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>4. Thông tin về HĐ vận tải. ( Dành cho đơn vị vận tải)</b>
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b></b>
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>Số Hợp đồng: </b>
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>5. Thông tin về chuyến đi : 88 duy tân, hà nội </b>
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>6. Thông tin về hàng hóa.</b>
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Tuyến vận chuyển:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Tên hàng hóa:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              ĐiỂM LẤY VỎ/HÀNG:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Khối lượng hàng hóa:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              ĐiỂM HẠ HÀNG/VỎ:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Hàng hóa thuộc TK số:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Thông tin người nhận hàng:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Khối lượng hàng hóa:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Vận đơn/BOOK:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Thông tin cont chì:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Tổng số KM:…………………………………..{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Loại cont :{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>7. Thông tin về ô tô chở hàng.</b>
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>8. Thông tin về Rơ mooc, sơ mi rơ mooc.</b>
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Biển số xe: 1
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Biển số Rơ mooc:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Khối lượng hàng hóa được phép chở:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Khối lượng hàng hóa được phép chở
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              K. lượng toàn bộ cho phép tham gia giao thông:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              K lượng toàn bộ cho phép tham gia giao thông:
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td colSpan="2" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>9 Phần dành cho người xếp dỡ hàng hóa lên xuống xe ghi (PHẢI CÓ CHỮ KÝ NGƯỜI NHẬN HÀNG )</b>
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>Thông tin về xếp hàng lên xe</b>
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>Thông tin về dỡ hàng xuống xe</b>
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Địa điểm:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Địa điểm:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Khối lượng hàng:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Khối lượng hàng:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Thời gian xếp hàng:{' '}
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              Thời gian xếp hàng:{' '}
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>Xác nhận của người xếp hàng:</b>
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>Xác nhận của người dỡ hàng:</b>
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>NGƯỜI LÀM LỆNH: </b>
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>THỜI GIAN ĐÓNG HÀNG : </b>
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <b>THỜI GIAN CẮT MÁNG : </b>
            </td>
            <td className="p-1" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              LƯU CONT…......................../ LƯU BÃI…........................ /<br />
              LƯU VỎ……………………..
            </td>
          </tr>
          <tr style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
            <td className="p-1 h-4rem" rowSpan="2" style={{ border: '1px solid black', borderCollapse: 'collapse' }}>
              <p> Ghi chú: </p>
            </td>
          </tr>
        </table>
      </div>
      <div className="flex justify-content-between text-center mt-3">
        <div>
          <b>Xác nhận của Khách hàng</b>
          <br />
          <i>(Ký và ghi rõ họ tên)</i>
        </div>
        <div>
          <b>Chữ ký ANGS</b>
          <br />
          <i>(Ký và ghi rõ họ tên)</i>
        </div>
        <div>
          <b>Ngày..... tháng..... năm 20</b>
          <br />
          <i>(Ký và ghi rõ họ tên)</i>
        </div>
      </div>
    </div>
  );
}

export default GVT;

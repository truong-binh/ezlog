import React from 'react';
import Select from 'react-select';
import { Input } from 'reactstrap';
export const searchDataItem = [
  //   {
  //     value: "DateRepair",
  //     label: "Ngày sửa chữa",
  //   },
  {
    value: 1,
    label: 'Chủ xe'
  },
  {
    value: 2,
    label: 'Phương tiện'
  },
  {
    value: 3,
    label: 'Mooc'
  },
  {
    value: 4,
    label: 'Loại'
  },
  {
    value: 5,
    label: 'Nội dung thay thế'
  },
  {
    value: 6,
    label: 'Nơi sửa chữa'
  },
  //   {
  //     value: "TypeRepair",
  //     label: "Sửa trong/ngoài",
  //   },
  {
    value: 7,
    label: 'Serial mới'
  },
  {
    value: 8,
    label: 'Tên phụ tùng'
  },
  {
    value: 9,
    label: 'Mã tạm ứng'
  },
  {
    value: 10,
    label: 'Mã nhân viên'
  },
  {
    value: 11,
    label: 'Nhà cung cấp'
  }
  //   {
  //     value: "Note",
  //     label: "Ghi chú",
  //   },
  //   {
  //     value: "DateFinish",
  //     label: "Ngày hoàn thành",
  //   },
];

export const outSourceData = [
  {
    value: true,
    label: 'Sửa ngoài'
  },
  {
    value: false,
    label: 'Sửa trong'
  }
];

export const searchDataDate = [
  {
    value: 0,
    label: 'Ngày sửa chữa'
  },
  {
    value: 1,
    label: 'Ngày hoàn thành hồ sơ'
  },
  {
    value: 2,
    label: 'Ngày thanh toán'
  }
];

// export const textSearch = (value, props) => {
//   console.log("props", ...props);
//   return (
//     <React.Fragment>
//       <Input
//         type="text"
//         placeholder="Nhập nội dung tìm kiếm"
//         value={value}
//         onChange={}
//       />
//     </React.Fragment>
//   );
// };

// export const inputDateSearch = () => {
//   return (
//     <React.Fragment>
//       <Input type="date" />
//     </React.Fragment>
//   );
// };

// export const selectSearch = (data) => {
//   return (
//     <React.Fragment>
//       <Select
//         placeholder={"Chọn trường tìm kiếm"}
//         // value={this.state.searchValue}
//         // onChange={(values) => this.onTextSearchChange(values)}
//         options={data}
//         isMulti
//       />
//     </React.Fragment>
//   );
// };

export class TextSearch extends React.Component {
  render() {
    return (
      <React.Fragment>
        <Input
          type="text"
          placeholder="Nhập nội dung tìm kiếm"
          value={this.props.value}
          onChange={(e) => this.props.onChangeTextSearch(e)}
        />
      </React.Fragment>
    );
  }
}

export class InputDateSearch extends React.Component {
  render() {
    return (
      <React.Fragment>
        <Input type="date" value={this.props.value} onChange={(e) => this.props.onChangeDateSearch(e)} />
      </React.Fragment>
    );
  }
}

export class SelectSearch extends React.Component {
  render() {
    return (
      <React.Fragment>
        <Select
          placeholder={'Chọn trường tìm kiếm'}
          value={this.props.value}
          onChange={(values) => this.props.onChangeSelectSearch(values)}
          options={this.props.data}
          isMulti
        />
      </React.Fragment>
    );
  }
}

// import React from 'react'

// class renderUpload extends React.Component {
//   constructor(props) {
//     super(props)
//     this.onChange = this.onChange.bind(this)
//   }

//   onChange(e) {
//     const { input: { onChange } } = this.props
//     onChange(e.target.files[0])
//   }

//   render() {
//     const { input: { value } } = this.props

//     return (<input
//       type="file"
//       value={value}
//       onChange={this.onChange}
//       multiple
//     />)
//   }
// }

// export default renderUpload
import React from 'react';

const adaptFileEventToValue = (delegate) => (e) => delegate(e.target.files);

const FileInput = ({ input: { value: omitValue, onChange, onBlur, ...inputProps }, meta: omitMeta, ...props }) => {
  return (
    <input
      onChange={adaptFileEventToValue(onChange)}
      // onBlur={adaptFileEventToValue(onBlur)}
      type="file"
      {...props.input}
      {...props}
    />
  );
};
export default React.memo(FileInput);

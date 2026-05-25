import React, { PureComponent } from 'react';
import ReactQuill from 'react-quill';

import 'quill/dist/quill.snow.css';

/* 2021/08/03 HuongPT Create renderTextEditors */

class renderTextEditors extends PureComponent {
  constructor(props) {
    super(props);
    // this.state = { text: initialText }; // You can also pass a Quill Delta here
    // this.handleChange = this.handleChange.bind(this);
    this.modules = {
      toolbar: [
        ['bold', 'italic', 'underline', 'strike'], // toggled buttons
        ['blockquote', 'code-block'],
        [{ header: 1 }, { header: 2 }], // custom button values
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ script: 'sub' }, { script: 'super' }], // superscript/subscript
        [{ indent: '-1' }, { indent: '+1' }], // outdent/indent
        [{ direction: 'rtl' }], // text direction
        [{ size: ['small', false, 'large', 'huge'] }], // custom dropdown
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        [{ color: [] }, { background: [] }], // dropdown with defaults from theme
        [{ font: [] }],
        [{ align: [] }],
        ['clean'] // remove formatting button
      ]
    };
  }

  //   handleChange(value) {
  //     this.setState({ text: value });
  //   }
  // do nothing with onblur to hold value
  onBlur = () => {};

  render() {
    const { input, type, meta, showErrOnUnTouch, ...rest } = this.props;
    return (
      <div>
        <ReactQuill modules={this.modules} {...input} {...rest} onBlur={(e) => this.onBlur()} />
        {(showErrOnUnTouch || meta?.touched) && meta?.error ? (
          <span style={{ color: 'red' }}>{(meta?.error?.message ?? null) || (meta?.error ?? null)}</span>
        ) : null}
      </div>
    );
  }
}

export default renderTextEditors;
